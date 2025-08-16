import { providerEnum, roleEnum, UserModel } from "../../models/User.model.js";
import { asyncHandler, successResponse } from "../../utils/response.js";
import * as DBService from "../../DB/db.service.js";
import { compareHash, generateHash } from "../../utils/security/hash.security.js";
import { generateEncryption } from "../../utils/security/encryption.security.js";
import { generateLoginCredentials, generateToken, getSignature, signatureTypeEnum } from "../../utils/security/token.security.js";
import { OAuth2Client } from "google-auth-library";
import { emailEvent } from "../../utils/events/email.event.js";
import { customAlphabet } from "nanoid";



export const signup = asyncHandler(async (req, res, next) => {
   
    const { fullName, email, password, age, gender, phone } = req.body;
  
    if (await DBService.findOne({ model: UserModel, filter: { email } })) {
        return next(new Error("Email Already Exist", { cause: 409 }));
    }

    const hashPassword = await generateHash({ plainText: password });
    const encPhone = await generateEncryption({ plainText: phone });
    const otp = customAlphabet('0123456789', 6)();
    const confirmEmailOtp = await generateHash({ plainText: otp });
    const [user] = await DBService.create({
        model: UserModel, data: [
            {
                fullName,
                email,
                password: hashPassword,
                age,
                gender,
                phone: encPhone,
                confirmEmailOtp: {
                    value: confirmEmailOtp,
                    attempt: 0,
                    expiredAt: Date.now() + 2 * 60 * 1000
                }
            }
        ]
    });

    emailEvent.emit("confirmEmail", { to: email, otp: otp });
    return successResponse({ res, status: 201, data: { user } });
});

export const confirmEmail = asyncHandler(async (req, res, next) => {
    const { email, otp } = req.body;
    // console.log({ email, otp });
    const user = await DBService.findOne({
        model: UserModel, filter: {
            email,
            confirmEmail: { $exists: false },
            confirmEmailOtp: { $exists: true }
        }
    });
    if (!user) {
        return next(new Error("In-valid Account Or Already Verified", { cause: 404 }));
    }
    const waitTime = (user.confirmEmailOtp.banUntil - Date.now()) / 1000;

    if (user.confirmEmailOtp.banUntil&&user.confirmEmailOtp.banUntil>Date.now()) {
        return next(new Error(`You're Temporarily Banned ,Try Again After ${waitTime} seconds`));
    }

    if (Date.now() - user.confirmEmailOtp.expiredAt > 2 * 60 * 1000) {
        return next(new Error("Code Expired ,You Need To Request A New one"));
    }

    if (user.confirmEmailOtp.attempt == 5) {
        await DBService.updateOne({
            model: UserModel,
            filter: { email },
            newData: {
                'confirmEmailOtp.banUntil': Date.now() + 5 * 60 * 1000,
                $inc: { __v: 1 }
            }
        })
        return next(new Error("Too Many Failed Attempts ,You're Temporarily Banned For 5 Minutes"));
    }

    if (!await compareHash({ plainText: otp, hashValue: user.confirmEmailOtp.value })) {
        await DBService.updateOne({
            model: UserModel,
            filter: { email },
            newData: {
                $inc: { 'confirmEmailOtp.attempt': 1, __v: 1 }
            }
        })
        return next(new Error("In-valid Otp"));
    }
    
    const updatedUser = await DBService.updateOne({
        model: UserModel,
        filter: { email },
        newData: {
            confirmEmail: Date.now(),
            $unset: { confirmEmailOtp: true },
            $inc: { __v: 1 }
        }
    })
    return updatedUser.matchedCount ? successResponse({ res, status: 200, data: {} }) :
        next(new Error("Fail To Confirm User Email"));
})


export const resendConfirmEmail = asyncHandler(async (req, res, next) => {

    const { email } = req.body;
    
    const user = await DBService.findOne({
        model: UserModel, filter: {
            email,
            confirmEmail: { $exists: false },
            confirmEmailOtp: { $exists: true }
        }
    });

    if (!user) {
        return next(new Error("In-valid Account Or Already Verified", { cause: 404 }));
    }

    const otp = customAlphabet('0123456789', 6)();
    const confirmEmailOtp = await generateHash({ plainText: otp });

    const waitTime = (user.confirmEmailOtp.banUntil - Date.now()) / 1000;

    if (user.confirmEmailOtp.banUntil && user.confirmEmailOtp.banUntil > Date.now()) {
        return next(new Error(`You're Temporarily Banned ,Try Again After ${waitTime} seconds`));
    }
   
    
    emailEvent.emit("confirmEmail", { to: email, otp: otp });
    const updatedUser = await DBService.updateOne({
        model: UserModel,
        filter: { email },
        newData: {
            $set: {
                'confirmEmailOtp.value': confirmEmailOtp,
                'confirmEmailOtp.attempt': 0,
                'confirmEmailOtp.expiredAt': Date.now() + 2 * 60 * 1000
            },
            $unset: { 'confirmEmailOtp.banUntil': 1 },
            $inc: { __v: 1 }
        }
    });
    return updatedUser.matchedCount ? successResponse({ res, status: 200, message: `Otp Send Successfully to ${email}` }) :
        next(new Error("Fail To Resend Email Confirmation"));
});


export const login = asyncHandler(async (req, res, next) => {
  
    const { email, password } = req.body;
    
    const user = await DBService.findOne({
        model: UserModel, filter: {
            email,
            provider: providerEnum.system
        }
    });
   
    if (!user) {
        return next(new Error("In-Valid Login Data", { cause: 404 }));
    }
    if (!user.confirmEmail) {
        return next(new Error("Please verify Your Account First"));
    } 

    if (user.deletedAt) {
        return next(new Error("This Account is Deleted", { cause: 404 }));
    }
    const match = await compareHash({ plainText: password, hashValue: user.password });
    // console.log({ plainText: password, hashValue: user.password, match });

    if (!match) {
        return next(new Error("In-Valid Login Data", { cause: 404 }));
    }

    const credentials = await generateLoginCredentials({ user });
    
    return successResponse({ res, data: { credentials } });
});

async function verifyGoogleAccount({ idToken } = {}) {
    
const client = new OAuth2Client();

    const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.WEB_CLIENT_IDS.split(","),
    });
  const payload = ticket.getPayload();
    return payload;
  
}

export const signupWithGmail = asyncHandler(async (req, res, next) => {
    const { idToken } = req.body;
    const { picture, name, email, email_verified, provider } = await verifyGoogleAccount({ idToken });

    if (!email_verified) {
        return next(new Error("Not Verified Account", { cause: 400 }));
    }

    const user = await DBService.findOne({
        model: UserModel,
        filter: { email }
    });
    if (user) {
        if (user.provider===providerEnum.google) {
            const signature = await getSignature({
                signatureLevel: user.role != roleEnum.user ? signatureTypeEnum.system : signatureTypeEnum.bearer
            });

            const access_token = await generateToken({
                payLoad: { _id: user._id },
                signature: signature.accessSignature
            });
    
            const refresh_token = await generateToken({

                payLoad: { _id: user._id },
                signature: signature.refreshSignature,
                options: {
                    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
                }
            });
     
            return successResponse({ res, data: { access_token, refresh_token } });
             // OR
          //  return loginWithGmail(req, res, next);
    
        }

        return next(new Error("Email Exist", { cause: 409 }));

    }

    const [newUser] = await DBService.create({
        model: UserModel,
        data: [
            {
                fullName: name,
                email,
                picture,
                confirmEmail: Date.now(),
                provider: providerEnum.google
                
            }
        ]
    })

    const signature = await getSignature({
        signatureLevel: user.role != roleEnum.user ? signatureTypeEnum.system : signatureTypeEnum.bearer
    });


    const access_token = await generateToken({
        payLoad: { _id: user._id },
        signature: signature.accessSignature
    });
    
    const refresh_token = await generateToken({

        payLoad: { _id: user._id },
        signature: signature.refreshSignature,
        options: {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
        }
    });
     
    return successResponse({ res, data: { access_token, refresh_token } });
    
   // return successResponse({ res, status: 201, data: { user:newUser._id } });
})

export const loginWithGmail = asyncHandler(async (req, res, next) => {
    const { idToken } = req.body;
    const { email, email_verified } = await verifyGoogleAccount({ idToken });

    if (!email_verified) {
        return next(new Error("Not Verified Account", { cause: 400 }));
    }

    const user = await DBService.findOne({
        model: UserModel,
        filter: { email, provider: providerEnum.google }
    });
    if (!user) {
        return next(new Error("In-valid Login Data Or In-valid Provider", { cause: 404 }));
    }

    const signature = await getSignature({
        signatureLevel: user.role != roleEnum.user ? signatureTypeEnum.system : signatureTypeEnum.bearer
    });

    const access_token = await generateToken({
        payLoad: { _id: user._id },
        signature: signature.accessSignature
    });
    
    const refresh_token = await generateToken({

        payLoad: { _id: user._id },
        signature: signature.refreshSignature,
        options: {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
        }
    });
     
    return successResponse({ res, data: { access_token, refresh_token } });
    
});


import { generalFields } from "../../middleware/validation.middleware.js";
import joi from 'joi';
import { logoutEnum } from "../../utils/security/token.security.js";
import { fileValidation } from "../../utils/multer/local.multer.js";

export const shareProfile = {
    params: joi.object().keys({
        userId: generalFields.id.required()
    }).required()
};

export const logout = {
    body: joi.object().keys({
        flag: joi.string().valid(...Object.keys(logoutEnum)).default(logoutEnum.stayLoggedIn)
    }).required()
};

export const updateBasicInfo = {
    body: joi.object().keys({
        fullName: generalFields.fullName,
        phone: generalFields.phone,
        gender: generalFields.gender
    }).required(),

};

export const freezeAccount = {
    params: joi.object().keys({
        userId: generalFields.id
    }).required()
};

export const restoreAccount = {
    params: joi.object().keys({
        userId: generalFields.id.required()
    }).required()
};

export const deleteAccount = {
    params: joi.object().keys({
        userId: generalFields.id.required()
    }).required()
};

export const updatePassword = {
    body: logout.body.append({
        oldPassword: generalFields.password.required(),
        password: generalFields.password.not(joi.ref("oldPassword")).required(),
        confirmPassword: generalFields.confirmPassword.required()
    }).required()

};


export const sendForgotPassword = {
    body: joi.object().keys({
        email: generalFields.email.required()
    })
};

export const verifyForgotPassword = {
    body: sendForgotPassword.body.append({
        otp: generalFields.otp.required()
    }).required()
};

export const resetPassword = {
    body: verifyForgotPassword.body.append({
        password: generalFields.password.required(),
        confirmPassword: generalFields.confirmPassword.required()
    }).required()
};

// export const profileCoverImage = {
//     files: joi.object().keys({
//         images: joi.array().items(joi.object().keys({
//             fieldname: generalFields.file.fieldname.valid("images").required(),
//             originalname: generalFields.file.originalname.required(),
//             encoding: generalFields.file.encoding.required(),
//             mimetype: generalFields.file.mimetype.valid(...fileValidation.image).required(),
//             // finalPath: generalFields.file.finalPath.required(),
//             destination: generalFields.file.destination.required(),
//             filename: generalFields.file.filename.required(),
//             path: generalFields.file.path.required(),
//             size: generalFields.file.size.required(),
//         }).required()).min(1).max(3).required(),
        

//             // certificates: joi.array().ordered(joi.object().keys({
//             //     fieldname: generalFields.file.fieldname.valid("certificates").required(),
//             //     originalname: generalFields.file.originalname.required(),
//             //     encoding: generalFields.file.encoding.required(),
//             //     mimetype: generalFields.file.mimetype.valid(fileValidation.document[0]).required(),
//             //     // finalPath: generalFields.file.finalPath.required(),
//             //     destination: generalFields.file.destination.required(),
//             //     filename: generalFields.file.filename.required(),
//             //     path: generalFields.file.path.required(),
//             //     size: generalFields.file.size.required()
//             // }).required()).length(1)
        
       
//     }).required()
// };

export const profileCoverImage = {
    files: joi.array().items(
        joi.object().keys({
            fieldname: generalFields.file.fieldname.valid("images").required(),
            originalname: generalFields.file.originalname.required(),
            encoding: generalFields.file.encoding.required(),
            mimetype: generalFields.file.mimetype.valid(...fileValidation.image).required(),
            // finalPath: generalFields.file.finalPath.required(),
            destination: generalFields.file.destination.required(),
            filename: generalFields.file.filename.required(),
            path: generalFields.file.path.required(),
            size: generalFields.file.size.required(),
        }).required()
    ).min(1).max(3).required(),
};


export const profileImage = {
    file: joi.object().keys({
        fieldname: generalFields.file.fieldname.valid("image").required(),
        originalname:generalFields.file.originalname.required(),
        encoding: generalFields.file.encoding.required(),
        mimetype: generalFields.file.mimetype.valid(...fileValidation.image).required(),
        // finalPath: generalFields.file.finalPath.required(),
        destination: generalFields.file.destination.required(),
        filename: generalFields.file.filename.required(),
        path: generalFields.file.path.required(),
        size: generalFields.file.size.required()
    }).required()
};
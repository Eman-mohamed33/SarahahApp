import { Router } from "express";
import * as userService from "./user.service.js";
import { auth, authentication, authorization } from "../../middleware/authentication.middleware.js";
import { endPoint } from "./user.authorization.js";
import * as validators from "./user.validation.js";
import { tokenTypeEnum } from "../../utils/security/token.security.js";
import { validation } from "../../middleware/validation.middleware.js";
import { fileValidation, localFieldUpload } from "../../utils/multer/local.multer.js";
import { cloudFieldUpload } from "../../utils/multer/cloud.multer.js";
const router = Router({
    caseSensitive: true,
    strict: true
});

router.post("/logout", authentication(), validation(validators.logout), userService.logout);

// router.get("/", authentication(), authorization({ accessRoles: endPoint.profile }), userService.profile);

router.get("/", auth({ accessRoles: endPoint.profile }), userService.profile);

router.get("/refresh-token", authentication({ tokenType: tokenTypeEnum.refresh }), userService.getNewLoginCredentials);

router.get("/:userId", validation(validators.shareProfile), userService.shareProfile);

router.patch("/", authentication(), validation(validators.updateBasicInfo), userService.updateBasicInfo);

router.patch("/update-Password", authentication(), validation(validators.updatePassword), userService.updatePassword);

router.patch("/forgot-Password", validation(validators.sendForgotPassword), userService.sendForgotPassword);

router.patch("/verify-forgot-Password", validation(validators.verifyForgotPassword), userService.verifyForgotPassword);

router.patch("/reset-Password", validation(validators.resetPassword), userService.resetPassword);

router.patch("/profile-image", authentication(), cloudFieldUpload({ validation: fileValidation.image }).single("image")
    , validation(validators.profileImage), userService.profileImage);

router.patch("/profile-cover-images", authentication(), cloudFieldUpload({  validation: fileValidation.image }).array("images", 3),
    validation(validators.profileCoverImage), userService.profileCoverImage);

// router.patch("/profile-documents", authentication(), localFieldUpload({ customPath: "User", validation: [...fileValidation.image, fileValidation.document[0]] }).fields([
//     { name: "images", maxCount: 2 },
//     { name: "certificates", maxCount: 1 }
// ]), validation(validators.profileCoverImage), userService.profileDocuments);
// router.patch("/profile-documents", authentication(), localFieldUpload({ customPath: "User", validation: [...fileValidation.image, fileValidation.document[0]] }).none(), userService.profileDocuments);

router.patch("/:userId/restore-account", auth({ accessRoles: endPoint.restoreAccount }), validation(validators.restoreAccount), userService.restoreAccount);

router.delete("{/:userId}/freeze-account", authentication(), validation(validators.freezeAccount), userService.freezeAccount);

router.delete("/:userId", auth({ accessRoles: endPoint.deleteAccount }), validation(validators.deleteAccount), userService.deleteAccount);





export default router;


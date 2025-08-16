import { Router } from "express";
import { cloudFieldUpload, fileValidation } from "../../utils/multer/cloud.multer.js";
import * as messageServices from "./message.service.js";
import * as validators from "./message.validation.js";
import { validation } from "../../middleware/validation.middleware.js";
import { authentication } from "../../middleware/authentication.middleware.js";
const router = Router({
    caseSensitive: true,
    strict: true
});

router.post("/:receiverId",
    cloudFieldUpload({ validation: fileValidation.image }).array("attachments", 3),
    validation(validators.sendMessage),
    messageServices.sendMessage
);

router.post("/:receiverId/sender",
    authentication(),
    cloudFieldUpload({ validation: fileValidation.image }).array("attachments", 3),
    validation(validators.sendMessage),
    messageServices.sendMessage
);

router.get("/messages", authentication(), messageServices.messageList);

router.get("/:messageId", validation(validators.getMessageById), messageServices.getMessageById);

router.delete("/:messageId/freeze-message", authentication(), validation(validators.freezeMessage), messageServices.freezeMessage);

router.delete("/:messageId", authentication(), validation(validators.deleteMessage), messageServices.deleteMessage);

router.patch("/:messageId", authentication(), validation(validators.restoreMessage), messageServices.restoreMessage);



export default router;
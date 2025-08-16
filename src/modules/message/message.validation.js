import joi from 'joi';
import { generalFields } from '../../middleware/validation.middleware.js';
import { fileValidation } from '../../utils/multer/cloud.multer.js';

export const sendMessage = {
    params: joi.object().keys({
        receiverId: generalFields.id.required()
    }).required(),

    body: joi.object().keys({
        content: joi.string().min(2).max(200000)
    }).required(),

    files: joi.array().items({
        fieldname: generalFields.file.fieldname.valid("attachments").required(),
        originalname: generalFields.file.originalname.required(),
        encoding: generalFields.file.encoding.required(),
        mimetype: generalFields.file.mimetype.valid(...fileValidation.image).required(),
        destination: generalFields.file.destination.required(),
        filename: generalFields.file.filename.required(),
        path: generalFields.file.path.required(),
        size: generalFields.file.size.required(),
    }).min(0).max(3)
};

export const getMessageById = {
    params: joi.object().keys({
        messageId: generalFields.id.required()
    }).required(),
}

export const freezeMessage = {
    params: joi.object().keys({
        messageId: generalFields.id.required()
    }).required(),
}

export const restoreMessage = {
    params: joi.object().keys({
        messageId: generalFields.id.required()
    }).required(),
}

export const deleteMessage = {
    params: joi.object().keys({
        messageId: generalFields.id.required()
    }).required(),
}
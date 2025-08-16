import { asyncHandler, successResponse } from "../../utils/response.js";
import * as DBService from "../../DB/db.service.js";
import { UserModel } from "../../models/User.model.js";
import { deleteFolderByPrefix, uploadFiles } from "../../utils/multer/cloudinary.js";
import { MessageModel } from "../../models/Message.model.js";

export const sendMessage = asyncHandler(async (req, res, next) => {
    if (!req.body.content && !req.files) {
        return next(new Error("Message Content Is Required"));
    }
    const { receiverId } = req.params;
    if (!await DBService.findOne({
        model: UserModel,
        filter: {
            _id: receiverId,
            deletedAt: { $exists: false },
            confirmEmail: { $exists: true }
        }
    })) {
        return next(new Error("In-Valid Recipient Account", { cause: 404 }));
    }

    const { content } = req.body;
    let attachments = [];

    if (req.files) {
        attachments = await uploadFiles({ files: req.files, path: `messages/${receiverId}` });
    }

    const message = await DBService.create({
        model: MessageModel,
        data: [{
            content,
            attachments,
            receiverId,
            senderId: req.user?._id
        }]
    });

    return successResponse({ res, status: 201, data: { message } });
})

export const messageList = asyncHandler(async (req, res, next) => {
    
    if (!await DBService.findOne({
        model: UserModel,
        filter: {
            _id: req.user._id,
             deletedAt: { $exists: false },
            confirmEmail: { $exists: true }
        }
    })) {
        return next(new Error("In-Valid User Account", { cause: 404 }));
    }

    const messages = await DBService.findAll({
        model: MessageModel,
        filter: {
            receiverId: req.user?._id
        }
    });
    return successResponse({ res, data: { messages } });
})

export const getMessageById = asyncHandler(async (req, res, next) => {
    const { messageId } = req.params;

    if (! await DBService.findOne({
        model: MessageModel,
        filter: {
            _id: messageId,
            deletedAt: { $exists: false }
        }
    })) {
        return next(new Error("Message Not Found", { cause: 404 }));
    }


    const message = await DBService.findById({
        model: MessageModel,
        id: messageId
    });

    return successResponse({ res, data: { message } });

});

export const freezeMessage = asyncHandler(async (req, res, next) => {

    const { messageId } = req.params;

       if (!await DBService.findOne({
        model: UserModel,
        filter: {
            _id: req.user._id,
             deletedAt: { $exists: false },
            confirmEmail: { $exists: true }
        }
    })) {
           return next(new Error("In-Valid User Account", { cause: 404 }));
    }

        const message = await DBService.findOneAndUpdate({
            model: MessageModel,
            filter: {
                _id: messageId,
                receiverId:req.user._id,
                deletedAt: { $exists: false }
            },
            data: {
                $unset: {
                    restoredAt: 1,
                    restoredBy: 1
                },
                deletedAt: Date.now(),
                deletedBy: req.user._id,
            }
        });
    
    
    return message ? successResponse({
        res, data: { message }
    }) : next(new Error("In-valid Message", { cause: 404 }));
        
        
})

export const restoreMessage = asyncHandler(async (req, res, next) => {
  
    const { messageId } = req.params;
    const message = await DBService.findOneAndUpdate({
        model: MessageModel,
        filter: {
            _id: messageId,
            deletedAt: { $exists: true },
            deletedBy: req.user?._id
        },
        data: {
            $unset: {
                deletedAt: 1,
                deletedBy: 1
            },
            restoredAt: Date.now(),
            restoredBy: req.user._id
        }
    });


    return message ? successResponse({
        res, data: { message }
    }) : next(new Error("In-valid message", { cause: 404 }));
    
    
});

export const deleteMessage = asyncHandler(async (req, res, next) => {
    const { messageId } = req.params;
    if (!await DBService.findOne({
        model: UserModel,
        filter: {
            _id: req.user._id,
            deletedAt: { $exists: false },
            confirmEmail: { $exists: true }
        }
    })) {
        return next(new Error("In-Valid User Account", { cause: 404 }));
    }

    const message = await DBService.deleteOne({
        model: MessageModel,
        filter: {
            _id: messageId,
            deletedBy: req.user._id,
            deletedAt: { $exists: true }
        }
    });

    if (message.deletedCount) {
        await deleteFolderByPrefix(
            { prefix: `messages/${req.user._id}` });
        
        
    }

    return message.deletedCount ? successResponse({
        res, data: { message }
    }) : next(new Error("In-valid Message", { cause: 404 }));
    
    
});


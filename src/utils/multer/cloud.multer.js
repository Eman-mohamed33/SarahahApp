import multer from "multer";
import { resizeImage } from "./image.size.js";

export const fileValidation = {
    image: ['image/jpeg', 'image/png', 'image/gif','application/octet-stream'],
    document: ['application/pdf', 'application/msword']
};

export const cloudFieldUpload = ({ validation = [] } = {}) => {
   
    const storage = multer.diskStorage({
       
    });
    
    // file multer validation
    const fileFilter = function (req, file, callback) {
        if (validation.includes(file.mimetype)) {
            return callback(null, true);
        }
        
        return callback("In-valid File Format", false);
    }

   
    return multer({
        fileFilter,
        storage
    })
};

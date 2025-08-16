import multer from "multer";
import path from "node:path";
import fs from 'node:fs';



export const fileValidation = {
    image: ['image/jpeg', 'image/png', 'image/gif','application/octet-stream'],
    document: ['application/pdf', 'application/msword']
};


export const localFieldUpload = ({ customPath = "general", validation = [] } = {}) => {
    let basePath = `uploads/${customPath}`;
   
    const storage = multer.diskStorage({
        destination: function (req, file, callback) {
            
            if (req.user?._id) {
                // user/_id(user id)
                basePath += `/${req.user._id}`;
            }
            let fullPath = path.resolve(`./src/${basePath}`);
            // create file if file not exist 
            if (!fs.existsSync(fullPath)) {
                // create child and parent if parent not exist
                fs.mkdirSync(fullPath, { recursive: true });
            }

            callback(null, path.resolve(fullPath))
        },
        filename: function (req, file, callback) {
          
            
            const uniqueFileName = Date.now() + "__" + Math.random() + "__" + file.originalname;
           // uploads/user/_id(user id)/uniqueFilename
            file.finalPath = basePath + "/" + uniqueFileName;
            callback(null, uniqueFileName);
        }
    });
    
    // file multer validation
    const fileFilter = function (req, file, callback) {
       
        if (validation.includes(file.mimetype)) {
            return callback(null, true);
        }
        
        return callback("In-valid File Format", false);
    }
    return multer({
        dest: "./temp",
        fileFilter,
        storage
    })
};



//selectImageSize({ filePath: path.resolve('./src/uploads/❛𝐋𝐔𝐍𝐄.jfif') });
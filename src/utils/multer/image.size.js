import sharp from "sharp";

export const resizeImage =  ({ inputFile = "", left = 50, top = 50, width = 400, height = 400, finalFile = "" } = {}) => {
    return  sharp(inputFile).extract({ left, top, width, height }).toFile(finalFile);
}


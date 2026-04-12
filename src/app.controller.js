import * as dotenv from 'dotenv';
import path from 'node:path';
dotenv.config({ path: path.join("./src/config/.env.dev") });
//dotenv.config({});
import express from "express";
import { connectDB } from "./DB/connection.db.js";
import authController from "./modules/auth/auth.controller.js";
import userController from "./modules/user/user.controller.js";
import messageController from "./modules/message/message.controller.js";
import cors from 'cors';
import { globalErrorHandling } from "./utils/response.js";
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';


async function bootstrap() {
    const app = express();
    const port = process.env.PORT || 5000;
    
   // Allow Access From Anywhere
    app.use(cors());

    app.use(helmet());
    app.use(morgan('dev'));

   // Rate Limit
    const limiter = rateLimit({
        windowMs: 60 * 1000,
        limit: 5,
        message: { error: "Too many requests, please try again later.😡" },
        handler: (req, res, next, options) => {
            return res.status(options.statusCode).json(options.message);
        }
    })

    app.use(limiter);
    
    // DB
    await connectDB();

    // morgan
    app.use(morgan('dev'));
    // upload files
    app.use("/uploads", express.static(path.resolve("./src/uploads")));
    
    // Convert Json Buffer
    app.use(express.json());
    
    // Routing;
    app.get("/", (req, res, next) => res.status(200).json({ message: "Welcome To SarahahApp ✉👀" }));
    app.use("/auth", authController);
    app.use("/user", userController);
    app.use("/message", messageController);
    app.use("{/*dummy}", (req, res, next) => res.status(404).json({ message: "In-Valid App Routing Page ❌" }));

    app.use(globalErrorHandling);
    app.listen(port, () => console.log(`Server Is Running On Port ${port}`));
    
}


export default bootstrap;
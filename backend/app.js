import express from "express";
import cookieParser from "cookie-parser";
import multer from "multer";
import cors from "cors";

const app = express();
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.FRONTEND_LINK
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      var msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

import userRouter from "./src/routes/user.routes.js";
import dashBoardRouter from "./src/routes/dashBoard.routes.js"
app.use("/api/v1/users", userRouter);
app.use("/api/v1/dashboard",dashBoardRouter)
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        // Handle multer-specific errors
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size too large. Maximum allowed size is 500KB.",
            });
        }
        return res.status(400).json({
            success: false,
            message: `File upload error: ${err.message}`,
        });
    }

    console.log(err);
    return res.status(500).json({
        success: false,
        message: "Something went wrong.",
    });
});

export { app };

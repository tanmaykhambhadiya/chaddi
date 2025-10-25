import { searchUserByEmail } from "../db/findUser.js";
import jwt from "jsonwebtoken";

const verifyToken = async (req, res, next) => {
    try {
        let token = req.cookies?.token;
        
        // Check Authorization header if token is not in cookies
        const authHeader = req.headers.authorization;
        if (!token && authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }

        if (!token) {
            return res
                .status(401)
                .json({ success: false, message: "Unauthorized request" });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await searchUserByEmail(decoded.email);

        if (user.length == 0) {
            return res
                .status(401)
                .json({ success: false, message: "invalid token" });
        }
        req.user = user[0];
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: error.message });
    }
};

export { verifyToken };

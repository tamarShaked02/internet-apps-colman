
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        res.status(401).send("Access Denied");
        return;
    }

    if (!process.env.TOKEN_SECRET) {
        res.status(500).send("Server Error");
        return;
    }

    jwt.verify(token, process.env.TOKEN_SECRET, (err, user) => {
        if (err) {
            res.status(403).send("Invalid Token");
            return;
        }
        req.user = user;
        next();
    });
};

export default authMiddleware;


import { Request, Response } from 'express';
import User from '../models/usersModel';
import bcrypt from 'bcrypt';
import jwt, { SignOptions } from 'jsonwebtoken';

const register = async (req: Request, res: Response) => {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            res.status(400).send("missing required fields");
            return;
        }
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });
        if (existingUser) {
            res.status(409).send("Username or Email already exists");
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const encryptedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username,
            email,
            password: encryptedPassword
        });

        const savedUser = await newUser.save();
        res.status(201).send(savedUser);
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
            res.status(400).send("invaild email or password");
            return;
        }

        if (!user.password) {
            res.status(500).send("User password missing");
            return;
        }

        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            res.status(400).send("invaild email or password");
            return;
        }

        if (!process.env.TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
            res.status(500).send("Server Error: Secrets not defined");
            return;
        }

        const tokenExpiration = process.env.TOKEN_EXPIRATION || '1h';
        const accessToken = jwt.sign({ _id: user._id }, process.env.TOKEN_SECRET as string, { expiresIn: tokenExpiration } as SignOptions);
        const refreshToken = jwt.sign({ _id: user._id }, process.env.REFRESH_TOKEN_SECRET);

        if (!user.refreshTokens) {
            user.refreshTokens = [];
        }

        user.refreshTokens.push(refreshToken);
        await user.save();

        res.status(200).send({
            accessToken,
            refreshToken,
            _id: user._id
        });
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

const logout = async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken;
    if (!refreshToken) {
        res.status(400).send("refreshToken is required");
        return;
    }
    try {
        const user = await User.findOne({ refreshTokens: refreshToken });
        if (!user) {
            res.status(400).send("refreshToken not found");
            return;
        }

        user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
        await user.save();
        res.status(200).send();
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

const refresh = async (req: Request, res: Response) => {
    const refreshToken = req.body.refreshToken;
    if (!refreshToken) {
        res.status(400).send("refreshToken is required");
        return;
    }

    try {
        const user = await User.findOne({ refreshTokens: refreshToken });
        if (!user) {
            res.status(403).send("Invalid refresh token");
            return;
        }

        if (!process.env.REFRESH_TOKEN_SECRET || !process.env.TOKEN_SECRET) {
            res.status(500).send("Server Error");
            return;
        }

        jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, async (err: any, userData: any) => {
            if (err) {
                res.status(403).send("Invalid refresh token");
                return;
            }

            const tokenExpiration = process.env.TOKEN_EXPIRATION || '1h';
            const accessToken = jwt.sign({ _id: user._id }, process.env.TOKEN_SECRET as string, { expiresIn: tokenExpiration } as SignOptions);
            const newRefreshToken = jwt.sign({ _id: user._id }, process.env.REFRESH_TOKEN_SECRET as string);

            user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
            user.refreshTokens.push(newRefreshToken);
            await user.save();

            res.status(200).send({
                accessToken,
                refreshToken: newRefreshToken
            });
        });
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

export default {
    register,
    login,
    logout,
    refresh
};

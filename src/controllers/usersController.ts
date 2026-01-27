
import { Request, Response } from 'express';
import User from '../models/usersModel';

const getUser = async (req: Request, res: Response) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            res.status(404).send("User not found");
            return;
        }
        // Exclude password and refresh tokens from response
        const { password, refreshTokens, ...otherDetails } = user.toObject();
        res.status(200).send(otherDetails);
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await User.find();
        const usersList = users.map(user => {
            const { password, refreshTokens, ...otherDetails } = user.toObject();
            return otherDetails;
        });
        res.status(200).send(usersList);
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

const updateUser = async (req: Request, res: Response) => {
    try {
        if (req.body.password) {
            res.status(400).send("Cannot update password via this endpoint");
            return;
        }
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!user) {
            res.status(404).send("User not found");
            return;
        }

        const { password, refreshTokens, ...otherDetails } = user.toObject();
        res.status(200).send(otherDetails);
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

const deleteUser = async (req: Request, res: Response) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) {
            res.status(404).send("User not found");
            return;
        }
        res.status(200).send("User deleted");
    } catch (err: any) {
        res.status(400).send(err.message);
    }
};

export default {
    getUser,
    getAllUsers,
    updateUser,
    deleteUser
};

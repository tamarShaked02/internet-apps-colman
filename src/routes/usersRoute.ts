
import express from 'express';
import usersController from '../controllers/usersController';
import authMiddleware from '../middleware/authMiddleware';

const router = express.Router();
router.get('/', authMiddleware, usersController.getAllUsers);
router.get('/:id', authMiddleware, usersController.getUser);
router.put('/:id', authMiddleware, usersController.updateUser);
router.delete('/:id', authMiddleware, usersController.deleteUser);

export default router;

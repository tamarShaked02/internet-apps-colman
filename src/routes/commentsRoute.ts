
import express from "express";
import * as CommentsController from "../controllers/commentsController";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

router.get("/", CommentsController.getAllComments);
router.get("/:id", CommentsController.getCommentById);
router.post("/", authMiddleware, CommentsController.createComment);
router.put("/:id", authMiddleware, CommentsController.updateComment);
router.delete("/:id", authMiddleware, CommentsController.deleteComment);

export default router;

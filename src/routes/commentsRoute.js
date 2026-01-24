import express from "express";
import * as CommentsController from "../controllers/commentsController.js";

const router = express.Router();

router.get("/", CommentsController.getAllComments);
router.get("/:id", CommentsController.getCommentById);
router.post("/", CommentsController.createComment);
router.put("/:id", CommentsController.updateComment);
router.delete("/:id", CommentsController.deleteComment);

export default router;


import express from "express";
import * as PostController from "../controllers/postsController";
import authMiddleware from "../middleware/authMiddleware";

const router = express.Router();

router.get("/", PostController.getAllPosts);
router.get("/:id", PostController.getPostById);
router.post("/", authMiddleware, PostController.createPost);
router.put("/:id", authMiddleware, PostController.updatePost);

export default router;

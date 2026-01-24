const express = require("express");
const router = express.Router();
const CommentsController = require("../controllers/comments_controller");

router.get("/", CommentsController.getAllComments);
router.get("/:id", CommentsController.getCommentById);
router.post("/", CommentsController.createComment);
router.put("/:id", CommentsController.updateComment);
router.delete("/:id", CommentsController.deleteComment);

module.exports = router;

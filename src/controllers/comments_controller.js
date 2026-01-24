const Comment = require("../models/comments_model");

const getAllComments = async (req, res) => {
    const filter = req.query.post ? { postId: req.query.post } : {};
    try {
        const comments = await Comment.find(filter);
        res.send(comments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getCommentById = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);
        if (comment) {
            res.send(comment);
        } else {
            res.status(404).send("Comment not found");
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createComment = async (req, res) => {
    const comment = new Comment({
        postId: req.body.postId,
        content: req.body.content,
        sender: req.body.sender,
    });

    try {
        const newComment = await comment.save();
        res.status(201).send(newComment);
    } catch (err) {
        res.status(400).send(err.message);
    }
};

const updateComment = async (req, res) => {
    try {
        const comment = await Comment.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (comment) {
            res.send(comment);
        } else {
            res.status(404).send("Comment not found");
        }
    } catch (err) {
        res.status(400).send(err.message);
    }
};

const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findByIdAndDelete(req.params.id);
        if (comment) {
            res.send({ message: "Comment deleted" });
        } else {
            res.status(404).send("Comment not found");
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getAllComments,
    getCommentById,
    createComment,
    updateComment,
    deleteComment,
};

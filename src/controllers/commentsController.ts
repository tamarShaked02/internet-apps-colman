
import { Request, Response } from 'express';
import Comment from "../models/commentsModel";

export const getAllComments = async (req: Request, res: Response) => {
  const filter = req.query.post ? { postId: req.query.post } : {};
  try {
    const comments = await Comment.find(filter);
    res.send(comments);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getCommentById = async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (comment) {
      res.send(comment);
    } else {
      res.status(404).send("Comment not found");
    }
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const createComment = async (req: Request, res: Response) => {
  if (!req.user || typeof req.user === 'string') {
    res.status(401).send("Unauthorized");
    return;
  }

  const comment = new Comment({
    postId: req.body.postId,
    content: req.body.content,
    sender: (req.user as any)._id,
  });

  try {
    const newComment = await comment.save();
    res.status(201).send(newComment);
  } catch (err: any) {
    res.status(400).send(err.message);
  }
};

export const updateComment = async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (comment) {
      res.send(comment);
    } else {
      res.status(404).send("Comment not found");
    }
  } catch (err: any) {
    res.status(400).send(err.message);
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (comment) {
      res.send({ message: "Comment deleted" });
    } else {
      res.status(404).send("Comment not found");
    }
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

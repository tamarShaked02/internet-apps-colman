
import { Request, Response } from 'express';
import Post from "../models/postsModel";

export const getAllPosts = async (req: Request, res: Response) => {
  const filter = req.query.sender ? { sender: req.query.sender } : {};
  try {
    const posts = await Post.find(filter);
    res.send(posts);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const getPostById = async (req: Request, res: Response) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post) {
      res.send(post);
    } else {
      res.status(404).send("Post not found");
    }
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
};

export const createPost = async (req: Request, res: Response) => {
  if (!req.user || typeof req.user === 'string') {
    res.status(401).send("Unauthorized");
    return;
  }

  const post = new Post({
    title: req.body.title,
    content: req.body.content,
    sender: (req.user as any)._id,
  });

  try {
    const newPost = await post.save();
    res.status(201).send(newPost);
  } catch (err: any) {
    res.status(400).send(err.message);
  }
};

export const updatePost = async (req: Request, res: Response) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (post) {
      res.send(post);
    } else {
      res.status(404).send("Post not found");
    }
  } catch (err: any) {
    res.status(400).send(err.message);
  }
};

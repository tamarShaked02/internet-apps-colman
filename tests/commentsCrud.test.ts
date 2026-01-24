
import request from "supertest";
import mongoose from "mongoose";
import app from "../app";
import Comment from "../src/models/commentsModel";
import Post from "../src/models/postsModel";
import User from "../src/models/usersModel";

beforeAll(async () => {
  const mongoUri =
    process.env.DATABASE_URL || "mongodb://127.0.0.1:27017/internet-apps-test";
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});

let token: string;
let userId: string;
let postId: any;

beforeEach(async () => {
  await Comment.deleteMany({});
  await Post.deleteMany({});
  await User.deleteMany({});

  const res = await request(app).post('/auth/register').send({
    username: "testuser_comments",
    email: "test_comments@example.com",
    password: "password123"
  });

  const loginRes = await request(app).post('/auth/login').send({
    email: "test_comments@example.com",
    password: "password123"
  });
  token = loginRes.body.accessToken;
  userId = loginRes.body._id;

  const post = await Post.create({
    title: "Test Post",
    content: "Test Content",
    sender: userId,
  });
  postId = post._id;
});

describe("Comments CRUD Operations", () => {
  describe("CREATE - POST /comments", () => {
    test("should create a new comment", async () => {
      const res = await request(app).post("/comments")
        .set('Authorization', `Bearer ${token}`)
        .send({
          postId: postId,
          content: "New comment",
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.content).toBe("New comment");
      expect(res.body.sender).toBe(userId);
      expect(res.body.postId.toString()).toBe(postId.toString());
    });

    test("should return 400 for missing required fields", async () => {
      const res = await request(app).post("/comments")
        .set('Authorization', `Bearer ${token}`)
        .send({
          postId: postId
          // missing content
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("READ - GET /comments", () => {
    test("should get all comments", async () => {
      await Comment.create({
        postId: postId,
        content: "Test comment 1",
        sender: userId,
      });

      const res = await request(app).get("/comments");
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
    });
  });

  describe("READ - GET /comments/:id", () => {
    test("should get a comment by id", async () => {
      const comment = await Comment.create({
        postId: postId,
        content: "Test comment",
        sender: userId,
      });

      const res = await request(app).get(`/comments/${comment._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.content).toBe("Test comment");
      expect(res.body.sender).toBe(userId);
    });
  });

  describe("UPDATE - PUT /comments/:id", () => {
    test("should update a comment", async () => {
      const comment = await Comment.create({
        postId: postId,
        content: "Original comment",
        sender: userId,
      });

      const res = await request(app).put(`/comments/${comment._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          content: "Updated comment",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.content).toBe("Updated comment");
    });
  });

  describe("DELETE - DELETE /comments/:id", () => {
    test("should delete a comment", async () => {
      const comment = await Comment.create({
        postId: postId,
        content: "Test comment",
        sender: userId,
      });

      const res = await request(app).delete(`/comments/${comment._id}`)
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Comment deleted");

      const deleted = await Comment.findById(comment._id);
      expect(deleted).toBeNull();
    });
  });
});

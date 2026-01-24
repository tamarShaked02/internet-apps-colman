import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import Comment from "../src/models/commentsModel.js";
import Post from "../src/models/postsModel.js";

beforeAll(async () => {
  const mongoUri =
    process.env.MONGODB_URI || "mongodb://localhost:27017/internet-apps-test";
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.connection.close();
});

beforeEach(async () => {
  await Comment.deleteMany({});
  await Post.deleteMany({});
});

describe("Comments CRUD Operations", () => {
  let postId;

  beforeEach(async () => {
    const post = await Post.create({
      title: "Test Post",
      content: "Test Content",
      sender: "testUser",
    });
    postId = post._id;
  });

  describe("CREATE - POST /comments", () => {
    test("should create a new comment", async () => {
      const res = await request(app).post("/comments").send({
        postId: postId,
        content: "New comment",
        sender: "user1",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.content).toBe("New comment");
      expect(res.body.sender).toBe("user1");
      expect(res.body.postId.toString()).toBe(postId.toString());
    });

    test("should return 400 for missing required fields", async () => {
      const res = await request(app).post("/comments").send({
        postId: postId,
        sender: "user1",
      });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("READ - GET /comments", () => {
    test("should get all comments", async () => {
      await Comment.create({
        postId: postId,
        content: "Test comment 1",
        sender: "user1",
      });
      await Comment.create({
        postId: postId,
        content: "Test comment 2",
        sender: "user2",
      });

      const res = await request(app).get("/comments");
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);
    });

    test("should filter comments by postId", async () => {
      const post2 = await Post.create({
        title: "Test Post 2",
        content: "Test Content 2",
        sender: "testUser2",
      });

      await Comment.create({
        postId: postId,
        content: "Comment for post 1",
        sender: "user1",
      });
      await Comment.create({
        postId: post2._id,
        content: "Comment for post 2",
        sender: "user2",
      });

      const res = await request(app).get(`/comments?post=${postId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].postId.toString()).toBe(postId.toString());
    });
  });

  describe("READ - GET /comments/:id", () => {
    test("should get a comment by id", async () => {
      const comment = await Comment.create({
        postId: postId,
        content: "Test comment",
        sender: "user1",
      });

      const res = await request(app).get(`/comments/${comment._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.content).toBe("Test comment");
      expect(res.body.sender).toBe("user1");
    });

    test("should return 404 for non-existent comment", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/comments/${fakeId}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("UPDATE - PUT /comments/:id", () => {
    test("should update a comment", async () => {
      const comment = await Comment.create({
        postId: postId,
        content: "Original comment",
        sender: "user1",
      });

      const res = await request(app).put(`/comments/${comment._id}`).send({
        content: "Updated comment",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.content).toBe("Updated comment");
      expect(res.body.sender).toBe("user1");
    });

    test("should return 404 when updating non-existent comment", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).put(`/comments/${fakeId}`).send({
        content: "Updated",
      });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("DELETE - DELETE /comments/:id", () => {
    test("should delete a comment", async () => {
      const comment = await Comment.create({
        postId: postId,
        content: "Test comment",
        sender: "user1",
      });

      const res = await request(app).delete(`/comments/${comment._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.message).toBe("Comment deleted");

      const deleted = await Comment.findById(comment._id);
      expect(deleted).toBeNull();
    });

    test("should return 404 for non-existent comment", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).delete(`/comments/${fakeId}`);
      expect(res.statusCode).toBe(404);
    });
  });
});

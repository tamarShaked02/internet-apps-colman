import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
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
  await Post.deleteMany({});
});

describe("Posts CRUD Operations", () => {
  describe("CREATE - POST /posts", () => {
    test("should create a new post", async () => {
      const res = await request(app).post("/posts").send({
        title: "New Post",
        content: "New Content",
        sender: "user1",
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe("New Post");
      expect(res.body.content).toBe("New Content");
      expect(res.body.sender).toBe("user1");
    });

    test("should return 400 for missing required fields", async () => {
      const res = await request(app).post("/posts").send({
        title: "New Post",
      });

      expect(res.statusCode).toBe(400);
    });

    test("should return 400 when missing content", async () => {
      const res = await request(app).post("/posts").send({
        title: "New Post",
        sender: "user1",
      });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("READ - GET /posts", () => {
    test("should get all posts", async () => {
      await Post.create({
        title: "Post 1",
        content: "Content 1",
        sender: "user1",
      });
      await Post.create({
        title: "Post 2",
        content: "Content 2",
        sender: "user2",
      });

      const res = await request(app).get("/posts");
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(2);
    });

    test("should filter posts by sender", async () => {
      await Post.create({
        title: "Post 1",
        content: "Content 1",
        sender: "user1",
      });
      await Post.create({
        title: "Post 2",
        content: "Content 2",
        sender: "user2",
      });

      const res = await request(app).get("/posts?sender=user1");
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].sender).toBe("user1");
      expect(res.body[0].title).toBe("Post 1");
    });

    test("should return empty array when no posts match filter", async () => {
      await Post.create({
        title: "Post 1",
        content: "Content 1",
        sender: "user1",
      });

      const res = await request(app).get("/posts?sender=nonexistent");
      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(0);
    });
  });

  describe("READ - GET /posts/:id", () => {
    test("should get a post by id", async () => {
      const post = await Post.create({
        title: "Test Post",
        content: "Test Content",
        sender: "user1",
      });

      const res = await request(app).get(`/posts/${post._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("Test Post");
      expect(res.body.content).toBe("Test Content");
      expect(res.body.sender).toBe("user1");
    });

    test("should return 404 for non-existent post", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/posts/${fakeId}`);
      expect(res.statusCode).toBe(404);
    });
  });

  describe("UPDATE - PUT /posts/:id", () => {
    test("should update a post", async () => {
      const post = await Post.create({
        title: "Original Title",
        content: "Original Content",
        sender: "user1",
      });

      const res = await request(app).put(`/posts/${post._id}`).send({
        title: "Updated Title",
        content: "Updated Content",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("Updated Title");
      expect(res.body.content).toBe("Updated Content");
      expect(res.body.sender).toBe("user1");
    });

    test("should update only title", async () => {
      const post = await Post.create({
        title: "Original Title",
        content: "Original Content",
        sender: "user1",
      });

      const res = await request(app).put(`/posts/${post._id}`).send({
        title: "New Title",
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("New Title");
      expect(res.body.content).toBe("Original Content");
    });

    test("should return 404 when updating non-existent post", async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app).put(`/posts/${fakeId}`).send({
        title: "Updated",
      });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("DELETE - DELETE /posts/:id", () => {
    test("should delete a post", async () => {
      const post = await Post.create({
        title: "Post to Delete",
        content: "Content",
        sender: "user1",
      });

      const res = await request(app).delete(`/posts/${post._id}`);

      expect(res.statusCode).toBe(404);
    });
  });
});

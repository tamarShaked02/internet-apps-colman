
import request from "supertest";
import mongoose from "mongoose";
import app from "../app";
import Post from "../src/models/postsModel";
import User from "../src/models/usersModel";

beforeAll(async () => {
  const mongoUri =
    process.env.DATABASE_URL || "mongodb://127.0.0.1:27017/internet-apps-test";
  // Check if connected
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(mongoUri);
  }
});

afterAll(async () => {
  await mongoose.connection.close();
});

let token: string;
let userId: string;

beforeEach(async () => {
  await Post.deleteMany({});
  await User.deleteMany({});

  const res = await request(app).post('/auth/register').send({
    username: "testuser_posts",
    email: "test_posts@example.com",
    password: "password123"
  });

  const loginRes = await request(app).post('/auth/login').send({
    email: "test_posts@example.com",
    password: "password123"
  });
  token = loginRes.body.accessToken;
  userId = loginRes.body._id;
});

describe("Posts CRUD Operations", () => {
  describe("CREATE - POST /posts", () => {
    test("should create a new post", async () => {
      const res = await request(app).post("/posts")
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: "New Post",
          content: "New Content"
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe("New Post");
      expect(res.body.content).toBe("New Content");
      expect(res.body.sender).toBe(userId);
    });

    test("should return 400 for missing required fields", async () => {
      const res = await request(app).post("/posts")
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: "New Post",
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("READ - GET /posts", () => {
    test("should get all posts", async () => {
      await Post.create({
        title: "Post 1",
        content: "Content 1",
        sender: userId,
      });

      const res = await request(app).get("/posts");
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBe(1);
    });
  });

  describe("READ - GET /posts/:id", () => {
    test("should get a post by id", async () => {
      const post = await Post.create({
        title: "Test Post",
        content: "Test Content",
        sender: userId,
      });

      const res = await request(app).get(`/posts/${post._id}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("Test Post");
      expect(res.body.content).toBe("Test Content");
      expect(res.body.sender).toBe(userId);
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
        sender: userId,
      });

      const res = await request(app).put(`/posts/${post._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({
          title: "Updated Title",
          content: "Updated Content",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe("Updated Title");
      expect(res.body.content).toBe("Updated Content");
    });
  });
});

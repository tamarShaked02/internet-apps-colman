import request from "supertest";
import app from "../app";
import mongoose from "mongoose";
import User from "../src/models/usersModel";
import jwt from "jsonwebtoken";

beforeAll(async () => {
  const mongoUri =
    process.env.DATABASE_URL || "mongodb://127.0.0.1:27017/internet-apps-test";
  await mongoose.connect(mongoUri);
  await User.deleteMany();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Auth Middleware Tests", () => {
  let validToken: string;
  let userId: string;

  beforeEach(async () => {
    // Create and login a user
    await request(app).post("/auth/register").send({
      username: "middleware_test_user",
      email: "middleware@example.com",
      password: "password123",
    });

    const loginRes = await request(app).post("/auth/login").send({
      email: "middleware@example.com",
      password: "password123",
    });

    validToken = loginRes.body.accessToken;
    userId = loginRes.body._id;
  });

  test("Should allow request with valid token", async () => {
    const res = await request(app)
      .get("/users")
      .set("Authorization", `Bearer ${validToken}`);
    expect(res.statusCode).toBe(200);
  });

  test("Should reject request with no token", async () => {
    const res = await request(app).get("/users");
    expect(res.statusCode).toBe(401);
    expect(res.text).toBe("Access Denied");
  });

  test("Should reject request with invalid token", async () => {
    const res = await request(app)
      .get("/users")
      .set("Authorization", "Bearer invalidtoken123");
    expect(res.statusCode).toBe(403);
    expect(res.text).toBe("Invalid Token");
  });

  test("Should reject request with malformed authorization header", async () => {
    const res = await request(app)
      .get("/users")
      .set("Authorization", "InvalidFormat token");
    expect(res.statusCode).toBe(403);
  });

  test("Should work with Bearer prefix", async () => {
    const res = await request(app)
      .get(`/users/${userId}`)
      .set("Authorization", `Bearer ${validToken}`);
    expect(res.statusCode).toBe(200);
  });

  test("Should reject if token is expired", async () => {
    const expiredToken = jwt.sign(
      { _id: userId },
      process.env.TOKEN_SECRET as string,
      { expiresIn: "0s" },
    );

    // Wait a bit to ensure token is expired
    await new Promise((resolve) => setTimeout(resolve, 100));

    const res = await request(app)
      .get("/users")
      .set("Authorization", `Bearer ${expiredToken}`);
    expect(res.statusCode).toBe(403);
  });
});

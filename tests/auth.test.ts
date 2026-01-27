import request from "supertest";
import app from "../app";
import mongoose from "mongoose";
import User from "../src/models/usersModel";

beforeAll(async () => {
  const mongoUri =
    process.env.DATABASE_URL ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/internet-apps-test";
  await mongoose.connect(mongoUri);
  await User.deleteMany();
});

afterAll(async () => {
  await mongoose.connection.close();
});

const testUser: any = {
  username: "testuser",
  email: "test@example.com",
  password: "password123",
};

describe("Auth Tests", () => {
  test("Register user", async () => {
    const res = await request(app).post("/auth/register").send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.username).toBe(testUser.username);
    expect(res.body.email).toBe(testUser.email);
    expect(res.body.password).not.toBe(testUser.password); // Should be hashed
  });

  test("Login user", async () => {
    const res = await request(app).post("/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    expect(res.body._id).toBeDefined();
    testUser.refreshToken = res.body.refreshToken;
    testUser.accessToken = res.body.accessToken;
  });

  test("Refresh token", async () => {
    const res = await request(app).post("/auth/refresh").send({
      refreshToken: testUser.refreshToken,
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.accessToken).toBeDefined();
    expect(res.body.refreshToken).toBeDefined();
    testUser.refreshToken = res.body.refreshToken; // Update refresh token
  });

  test("Logout user", async () => {
    const res = await request(app).post("/auth/logout").send({
      refreshToken: testUser.refreshToken,
    });
    expect(res.statusCode).toBe(200);
  });

  test("Refesh with invalid token", async () => {
    const res = await request(app).post("/auth/refresh").send({
      refreshToken: "invalidtoken",
    });
    expect(res.statusCode).not.toBe(200);
  });

  test("Register with missing fields", async () => {
    const res = await request(app).post("/auth/register").send({
      username: "testuser2",
      // missing email and password
    });
    expect(res.statusCode).toBe(400);
  });

  test("Register with duplicate email", async () => {
    const res = await request(app).post("/auth/register").send({
      username: "newuser",
      email: testUser.email, // Same email as testUser
      password: "password123",
    });
    expect(res.statusCode).toBe(409);
  });

  test("Login with invalid email", async () => {
    const res = await request(app).post("/auth/login").send({
      email: "nonexistent@example.com",
      password: "password123",
    });
    expect(res.statusCode).toBe(400);
  });

  test("Login with invalid password", async () => {
    const res = await request(app).post("/auth/login").send({
      email: testUser.email,
      password: "wrongpassword",
    });
    expect(res.statusCode).toBe(400);
  });

  test("Logout with missing refreshToken", async () => {
    const res = await request(app).post("/auth/logout").send({});
    expect(res.statusCode).toBe(400);
  });

  test("Logout with invalid refreshToken", async () => {
    const res = await request(app).post("/auth/logout").send({
      refreshToken: "invalidtoken",
    });
    expect(res.statusCode).toBe(400);
  });

  test("Refresh with missing refreshToken", async () => {
    const res = await request(app).post("/auth/refresh").send({});
    expect(res.statusCode).toBe(400);
  });
});

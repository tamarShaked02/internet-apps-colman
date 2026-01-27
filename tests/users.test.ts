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

const testUser = {
  username: "testuser_crud",
  email: "test_crud@example.com",
  password: "password123",
};

let token: string;
let userId: string;

describe("Users CRUD Operations", () => {
  test("Setup: Register and Login", async () => {
    await request(app).post("/auth/register").send(testUser);
    const loginRes = await request(app).post("/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });
    token = loginRes.body.accessToken;
    userId = loginRes.body._id;
    expect(token).toBeDefined();
  });

  test("Get all users", async () => {
    const res = await request(app)
      .get("/users")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test("Get user by ID", async () => {
    const res = await request(app)
      .get(`/users/${userId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.username).toBe(testUser.username);
    expect(res.body.email).toBe(testUser.email);
    expect(res.body.password).toBeUndefined(); // Password should not be returned
  });

  test("Update user", async () => {
    const res = await request(app)
      .put(`/users/${userId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "updateduser" });
    expect(res.statusCode).toBe(200);
    expect(res.body.username).toBe("updateduser");
  });

  test("Delete user", async () => {
    const res = await request(app)
      .delete(`/users/${userId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);

    // Verify deletion
    const checkRes = await request(app)
      .get(`/users/${userId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(checkRes.statusCode).toBe(404);
  });

  test("Get non-existent user", async () => {
    const fakeId = "507f1f77bcf86cd799439011";
    const res = await request(app)
      .get(`/users/${fakeId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(404);
    expect(res.text).toBe("User not found");
  });

  test("Update non-existent user", async () => {
    const fakeId = "507f1f77bcf86cd799439011";
    const res = await request(app)
      .put(`/users/${fakeId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ username: "newname" });
    expect(res.statusCode).toBe(404);
    expect(res.text).toBe("User not found");
  });

  test("Delete non-existent user", async () => {
    const fakeId = "507f1f77bcf86cd799439011";
    const res = await request(app)
      .delete(`/users/${fakeId}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(404);
    expect(res.text).toBe("User not found");
  });

  test("Update user with password should fail", async () => {
    // Create another user for this test
    const newUser = {
      username: "testuser_password",
      email: "test_password@example.com",
      password: "password123",
    };

    await request(app).post("/auth/register").send(newUser);
    const loginRes = await request(app).post("/auth/login").send({
      email: newUser.email,
      password: newUser.password,
    });
    const newToken = loginRes.body.accessToken;
    const newUserId = loginRes.body._id;

    const res = await request(app)
      .put(`/users/${newUserId}`)
      .set("Authorization", `Bearer ${newToken}`)
      .send({ password: "newpassword" });
    expect(res.statusCode).toBe(400);
    expect(res.text).toBe("Cannot update password via this endpoint");
  });

  test("Get all users should return array without passwords", async () => {
    const res = await request(app)
      .get("/users")
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    res.body.forEach((user: any) => {
      expect(user.password).toBeUndefined();
      expect(user.refreshTokens).toBeUndefined();
    });
  });
});

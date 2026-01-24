
import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import User from '../src/models/usersModel';

beforeAll(async () => {
    const mongoUri = process.env.DATABASE_URL || process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/internet-apps-test";
    await mongoose.connect(mongoUri);
    await User.deleteMany();
});

afterAll(async () => {
    await mongoose.connection.close();
});

const testUser: any = {
    username: "testuser",
    email: "test@example.com",
    password: "password123"
};

describe("Auth Tests", () => {
    test("Register user", async () => {
        const res = await request(app).post('/auth/register').send(testUser);
        expect(res.statusCode).toBe(201);
        expect(res.body.username).toBe(testUser.username);
        expect(res.body.email).toBe(testUser.email);
        expect(res.body.password).not.toBe(testUser.password); // Should be hashed
    });

    test("Login user", async () => {
        const res = await request(app).post('/auth/login').send({
            email: testUser.email,
            password: testUser.password
        });
        expect(res.statusCode).toBe(200);
        expect(res.body.accessToken).toBeDefined();
        expect(res.body.refreshToken).toBeDefined();
        expect(res.body._id).toBeDefined();
        testUser.refreshToken = res.body.refreshToken;
        testUser.accessToken = res.body.accessToken;
    });

    test("Refresh token", async () => {
        const res = await request(app).post('/auth/refresh').send({
            refreshToken: testUser.refreshToken
        });
        expect(res.statusCode).toBe(200);
        expect(res.body.accessToken).toBeDefined();
        expect(res.body.refreshToken).toBeDefined();
        testUser.refreshToken = res.body.refreshToken; // Update refresh token
    });

    test("Logout user", async () => {
        const res = await request(app).post('/auth/logout').send({
            refreshToken: testUser.refreshToken
        });
        expect(res.statusCode).toBe(200);
    });

    test("Refesh with invalid token", async () => {
        const res = await request(app).post('/auth/refresh').send({
            refreshToken: "invalidtoken"
        });
        expect(res.statusCode).not.toBe(200);
    });
});

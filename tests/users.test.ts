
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

const testUser = {
    username: "testuser_crud",
    email: "test_crud@example.com",
    password: "password123"
};

let token: string;
let userId: string;

describe("Users CRUD Operations", () => {
    test("Setup: Register and Login", async () => {
        await request(app).post('/auth/register').send(testUser);
        const loginRes = await request(app).post('/auth/login').send({
            email: testUser.email,
            password: testUser.password
        });
        token = loginRes.body.accessToken;
        userId = loginRes.body._id;
        expect(token).toBeDefined();
    });

    test("Get all users", async () => {
        const res = await request(app).get('/users').set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThan(0);
    });

    test("Get user by ID", async () => {
        const res = await request(app).get(`/users/${userId}`).set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(200);
        expect(res.body.username).toBe(testUser.username);
        expect(res.body.email).toBe(testUser.email);
        expect(res.body.password).toBeUndefined(); // Password should not be returned
    });

    test("Update user", async () => {
        const res = await request(app).put(`/users/${userId}`)
            .set('Authorization', `Bearer ${token}`)
            .send({ username: "updateduser" });
        expect(res.statusCode).toBe(200);
        expect(res.body.username).toBe("updateduser");
    });

    test("Delete user", async () => {
        const res = await request(app).delete(`/users/${userId}`).set('Authorization', `Bearer ${token}`);
        expect(res.statusCode).toBe(200);

        // Verify deletion
        const checkRes = await request(app).get(`/users/${userId}`).set('Authorization', `Bearer ${token}`);
        expect(checkRes.statusCode).toBe(404);
    });
});

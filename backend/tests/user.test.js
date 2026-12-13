require("dotenv").config();
const os = require("os");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");


const app = require("../src/app");
const User = require("../src/models/user");

let mongoServer;

jest.setTimeout(30000);

// Connect to temporary test database

beforeAll(async () => {
    console.log("Starting MongoDB Memory Server...");

    mongoServer = await MongoMemoryServer.create();

    const uri = mongoServer.getUri();

    console.log("MongoDB URI:", uri);

    try {
        await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: {
        os: os
    }
});

        console.log("Test database connected!");
    } catch (error) {
        console.error("CONNECTION ERROR:", error);
        throw error;
    }
});

// Clear users after each test
afterEach(async () => {
    if (mongoose.connection.readyState === 1) {
        await User.deleteMany({});
    }
});

// Close database connection
afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
        await mongoose.connection.dropDatabase();
        await mongoose.connection.close();
    }

    if (mongoServer) {
        await mongoServer.stop();
    }
});

// User Registration Tests
// User Registration Tests
describe("User Registration", () => {

    test("should register a new user successfully", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Kriti",
                email: "kriti@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(201);

        const user = await User.findOne({
            email: "kriti@example.com"
        });

        expect(user).not.toBeNull();
        expect(user.role).toBe("user");
        expect(user.password).not.toBe("password123");
    });

    // Duplicate email test
    test("should not register a user with an existing email", async () => {

        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Kriti",
                email: "kriti@example.com",
                password: "password123"
            });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Another User",
                email: "kriti@example.com",
                password: "another123"
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe("User already exists");
    });

});

test("should not register a user without required fields", async () => {

    const response = await request(app)
        .post("/api/auth/register")
        .send({
            name: "Kriti",
            email: "kriti@example.com"
        });

    expect(response.statusCode).toBe(400);
});

describe("User Login", () => {

    test("should login an existing user successfully", async () => {

        // First register a user
        await request(app)
            .post("/api/auth/register")
            .send({
                name: "Kriti",
                email: "kriti@example.com",
                password: "password123"
            });

        // Now try to login
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "kriti@example.com",
                password: "password123"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.message).toBe("Login successful");
        expect(response.body.token).toBeDefined();

    });


});

test("should not login with an incorrect password", async () => {

    await request(app)
        .post("/api/auth/register")
        .send({
            name: "Kriti",
            email: "kriti@example.com",
            password: "password123"
        });

    const response = await request(app)
        .post("/api/auth/login")
        .send({
            email: "kriti@example.com",
            password: "wrongpassword"
        });

    expect(response.statusCode).toBe(401);
    expect(response.body.message).toBe("Invalid email or password");

});
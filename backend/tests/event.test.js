require("dotenv").config();

const os = require("os");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const Booking = require("../src/models/booking");

const app = require("../src/app");
const User = require("../src/models/user");
const Event = require("../src/models/event");
let mongoServer;
let adminToken;
let userToken;

jest.setTimeout(30000);

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri(), {
    serverSelectionTimeoutMS: 5000,
    runtimeAdapters: { os: os },
  });
});

beforeEach(async () => {
  const registerResponse = await request(app).post("/api/auth/register").send({
    name: "Admin",
    email: "admin@example.com",
    password: "password123",
  });

  await User.findByIdAndUpdate(registerResponse.body.user.id, {
    role: "admin",
  });

  const loginResponse = await request(app).post("/api/auth/login").send({
    email: "admin@example.com",
    password: "password123",
  });

  adminToken = loginResponse.body.token;

  await request(app).post("/api/auth/register").send({
    name: "Normal User",
    email: "user@example.com",
    password: "password123",
  });

  const userLogin = await request(app).post("/api/auth/login").send({
    email: "user@example.com",
    password: "password123",
  });

  userToken = userLogin.body.token;
});

afterEach(async () => {
  await User.deleteMany({});
  await Event.deleteMany({});
  await Booking.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});


describe("Event Management", () => {

  test("admin should create an event successfully", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "EVT001",
        name: "Music Concert",
        venue: "Gwalior Auditorium",
        category: "concert",
        date: "2027-01-15T18:00:00.000Z",
        price: 500,
        seatsAvailable: 100,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.event.name).toBe("Music Concert");
    expect(response.body.event.seatsAvailable).toBe(100);
  });

  test("normal user should not be allowed to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        eventCode: "EVT002",
        name: "Sports Event",
        venue: "Gwalior Stadium",
        category: "sports",
        date: "2027-02-15T18:00:00.000Z",
        price: 300,
        seatsAvailable: 50,
      });

    expect(response.statusCode).toBe(403);
  });

  test("admin should not create duplicate event codes", async () => {
    const eventData = {
      eventCode: "EVT003",
      name: "Music Concert",
      venue: "Gwalior Auditorium",
      category: "concert",
      date: "2027-03-15T18:00:00.000Z",
      price: 500,
      seatsAvailable: 100,
    };

    await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventData);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.statusCode).toBe(409);
  });

test("logged-in user should view upcoming events", async () => {
    await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVT004",
            name: "Tech Conference",
            venue: "ITM University",
            category: "conference",
            date: "2027-04-15T10:00:00.000Z",
            price: 400,
            seatsAvailable: 200
        });

    const response = await request(app)
        .get("/api/events")
        .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].name).toBe("Tech Conference");
});

test("user should search events by name", async () => {
    await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVT005",
            name: "Rock Music Festival",
            venue: "Gwalior Stadium",
            category: "concert",
            date: "2027-05-15T18:00:00.000Z",
            price: 600,
            seatsAvailable: 150
        });

    const response = await request(app)
        .get("/api/events/search?name=Rock")
        .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].name).toBe("Rock Music Festival");
});

test("admin should update an event", async () => {
    const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVT006",
            name: "Old Concert",
            venue: "Gwalior Hall",
            category: "concert",
            date: "2027-06-15T18:00:00.000Z",
            price: 500,
            seatsAvailable: 100
        });

    const eventId = created.body.event._id;

    const response = await request(app)
        .put(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ name: "Updated Concert" });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.name).toBe("Updated Concert");
});

test("admin should delete an event", async () => {
    const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVT007",
            name: "Delete Concert",
            venue: "Gwalior Hall",
            category: "concert",
            date: "2027-07-15T18:00:00.000Z",
            price: 500,
            seatsAvailable: 100
        });

    const eventId = created.body.event._id;

    const response = await request(app)
        .delete(`/api/events/${eventId}`)
        .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Event deleted successfully");
});


test("logged-in user should book tickets successfully", async () => {
    const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVTBOOK01",
            name: "Booking Test Concert",
            venue: "Gwalior Hall",
            category: "concert",
            date: "2027-08-15T18:00:00.000Z",
            price: 500,
            seatsAvailable: 100
        });

    const eventId = created.body.event._id;

    const response = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

    expect(response.statusCode).toBe(201);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.totalPrice).toBe(1000);

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent.seatsAvailable).toBe(98);
});


test("user should view their bookings", async () => {
    const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVTBOOK02",
            name: "My Booking Concert",
            venue: "Gwalior Hall",
            category: "concert",
            date: "2027-09-15T18:00:00.000Z",
            price: 500,
            seatsAvailable: 100
        });

    const eventId = created.body.event._id;

    await request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 2 });

    const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.bookings.length).toBe(1);
    expect(response.body.bookings[0].tickets).toBe(2);
});


//cancellation
test("user should cancel booking and restore event seats", async () => {
    const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVTCANCEL01",
            name: "Cancellation Test Concert",
            venue: "Gwalior Hall",
            category: "concert",
            date: "2027-10-15T18:00:00.000Z",
            price: 500,
            seatsAvailable: 100
        });

    const eventId = created.body.event._id;

    const booked = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 3 });

    const bookingId = booked.body.booking._id;

    const response = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.booking.status).toBe("cancelled");

    const updatedEvent = await Event.findById(eventId);
    expect(updatedEvent.seatsAvailable).toBe(100);
});



test("admin should add seats to an event", async () => {
    const created = await request(app)
        .post("/api/events")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
            eventCode: "EVTSEATS01",
            name: "Extra Seats Concert",
            venue: "Gwalior Hall",
            category: "concert",
            date: "2027-11-15T18:00:00.000Z",
            price: 500,
            seatsAvailable: 50
        });

    const eventId = created.body.event._id;

    const response = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 30 });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(80);
});



});

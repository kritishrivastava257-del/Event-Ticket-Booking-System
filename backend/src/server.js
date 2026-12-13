require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const app = express();

app.use(express.json());
mongoose
  .connect("mongodb://localhost:27017/EventTicketBooking")
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.log(err, "DB Connection Failed"));

app.listen(4000, (err) =>
  err ? console.log(err) : console.log("Server is running at Port 4000"),
);
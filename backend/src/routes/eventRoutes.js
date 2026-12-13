
const express = require("express");
const router = express.Router();
const { bookEvent } = require("../controllers/bookingController");

const {
    createEvent,
    getEvents,
    searchEvents,updateEvent,deleteEvent,addSeats
} = require("../controllers/eventController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

router.get("/search", protect, searchEvents);
router.get("/", protect, getEvents);
router.post("/", protect, adminOnly, createEvent);
router.post("/:id/book", protect, bookEvent);
router.put("/:id", protect, adminOnly, updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);
router.post("/:id/add-seats", protect, adminOnly, addSeats);

module.exports = router;


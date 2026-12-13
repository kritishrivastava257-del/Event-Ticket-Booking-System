
const express = require("express");
const router = express.Router();

const {
    bookEvent,
    getMyBookings,
    cancelBooking
} = require("../controllers/bookingController");

const { protect } = require("../middleware/authMiddleware");

// Create booking
router.post("/:id", protect, bookEvent);

// Get logged-in user's bookings
router.get("/me", protect, getMyBookings);

// Cancel booking
router.post("/:id/cancel", protect, cancelBooking);

module.exports = router;


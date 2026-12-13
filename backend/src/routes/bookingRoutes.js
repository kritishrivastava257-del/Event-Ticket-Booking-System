
const express = require("express");
const router = express.Router();

const { getMyBookings,cancelBooking } = require("../controllers/bookingController");
const { protect } = require("../middleware/authMiddleware");

router.get("/me", protect, getMyBookings);
router.post("/:id/cancel", protect, cancelBooking);

module.exports = router;

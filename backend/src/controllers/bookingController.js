
const Booking = require("../models/booking");
const Event = require("../models/event");

const bookEvent = async (req, res) => {
    try {
        const { tickets } = req.body;

        // Validate ticket quantity
        if (!Number.isInteger(tickets) || tickets < 1) {
            return res.status(400).json({
                message: "Tickets must be a positive integer"
            });
        }

        // Find event and reserve seats atomically
        const event = await Event.findOneAndUpdate(
            {
                _id: req.params.id,
                date: { $gt: new Date() },
                seatsAvailable: { $gte: tickets }
            },
            {
                $inc: { seatsAvailable: -tickets }
            },
            { new: true }
        );

        if (!event) {
            return res.status(400).json({
                message: "Event unavailable or insufficient seats"
            });
        }

        const booking = await Booking.create({
            user: req.user.id,
            event: event._id,
            tickets,
            totalPrice: event.price * tickets
        });

        return res.status(201).json({
            message: "Tickets booked successfully",
            booking
        });

    } catch (error) {
        return res.status(500).json({
            message: "Booking failed",
            error: error.message
        });
    }
};


const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            user: req.user.id
        })
            .populate("event", "name venue date price eventCode")
            .sort({ bookedAt: -1 });

        return res.status(200).json({ bookings });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to fetch bookings",
            error: error.message
        });
    }
};

//cancelBooking
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Only the booking owner can cancel
        if (booking.user.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You cannot cancel this booking"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                message: "Booking already cancelled"
            });
        }

        const event = await Event.findById(booking.event);

        if (!event || event.date <= new Date()) {
            return res.status(400).json({
                message: "Cannot cancel booking after event starts"
            });
        }

        // Restore available seats
        await Event.findByIdAndUpdate(
            event._id,
            { $inc: { seatsAvailable: booking.tickets } }
        );

        booking.status = "cancelled";
        await booking.save();

        return res.status(200).json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {
        return res.status(500).json({
            message: "Cancellation failed",
            error: error.message
        });
    }
};



module.exports = { bookEvent,getMyBookings,cancelBooking };

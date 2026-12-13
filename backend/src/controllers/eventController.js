
const Event = require("../models/event");

const createEvent = async (req, res) => {
    try {
        const {
            eventCode,
            name,
            venue,
            category,
            date,
            price,
            seatsAvailable
        } = req.body;

        if (
            !eventCode || !name || !venue ||
            !category || !date ||
            price === undefined ||
            seatsAvailable === undefined
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (new Date(date) <= new Date()) {
            return res.status(400).json({
                message: "Event date must be in the future"
            });
        }

        const existingEvent = await Event.findOne({ eventCode });

        if (existingEvent) {
            return res.status(409).json({
                message: "Event code already exists"
            });
        }

        const event = await Event.create({
            eventCode,
            name,
            venue,
            category,
            date,
            price,
            seatsAvailable
        });

        return res.status(201).json({
            message: "Event created successfully",
            event
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Event code already exists"
            });
        }

        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


const getEvents = async (req, res) => {
    try {
        const events = await Event.find({
            date: { $gt: new Date() }
        }).sort({ date: 1 });

        return res.status(200).json({
            events
        });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


const searchEvents = async (req, res) => {
    try {
        const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;

        const filter = {
            date: { $gt: new Date() }
        };

        if (name) {
            filter.name = { $regex: name, $options: "i" };
        }

        if (venue) {
            filter.venue = { $regex: venue, $options: "i" };
        }

        if (category) {
            filter.category = category.toLowerCase();
        }

        if (startDate || endDate) {
            filter.date = { $gt: new Date() };

            if (startDate) {
                filter.date.$gte = new Date(startDate);
            }

            if (endDate) {
                filter.date.$lte = new Date(endDate);
            }
        }

        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};

            if (minPrice !== undefined) {
                filter.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                filter.price.$lte = Number(maxPrice);
            }
        }

        const events = await Event.find(filter).sort({ date: 1 });

        return res.status(200).json({ events });

    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};


const updateEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({ message: "Event not found" });
        }

        const allowedFields = [
            "eventCode", "name", "venue",
            "category", "date", "price", "seatsAvailable"
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                event[field] = req.body[field];
            }
        }

        await event.save();

        return res.status(200).json({
            message: "Event updated successfully",
            event
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Event code already exists"
            });
        }

        return res.status(400).json({
            message: "Unable to update event",
            error: error.message
        });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        return res.status(200).json({
            message: "Event deleted successfully"
        });
    } catch (error) {
        return res.status(400).json({
            message: "Invalid event ID"
        });
    }
};


const addSeats = async (req, res) => {
    try {
        const { seats } = req.body;

        if (!Number.isInteger(seats) || seats <= 0) {
            return res.status(400).json({
                message: "Seats must be a positive integer"
            });
        }

        const event = await Event.findOneAndUpdate(
            {
                _id: req.params.id,
                date: { $gt: new Date() }
            },
            {
                $inc: { seatsAvailable: seats }
            },
            { returnDocument: "after" }
        );

        if (!event) {
            return res.status(404).json({
                message: "Event not found or already started"
            });
        }

        return res.status(200).json({
            message: "Seats added successfully",
            event
        });

    } catch (error) {
        return res.status(500).json({
            message: "Unable to add seats",
            error: error.message
        });
    }
};




module.exports = {
    createEvent,
    getEvents,
    searchEvents,
    updateEvent,
    deleteEvent,
    addSeats
};
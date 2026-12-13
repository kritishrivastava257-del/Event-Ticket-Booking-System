
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
    {
        eventCode: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        name: {
            type: String,
            required: true,
            trim: true
        },
        venue: {
            type: String,
            required: true,
            trim: true
        },
        category: {
            type: String,
            required: true,
            enum: [
                "concert",
                "conference",
                "sports",
                "theatre",
                "other",
                "technology"
            ],
            lowercase: true,
            trim: true
        },
        date: {
            type: Date,
            required: true
        },
        price: {
            type: Number,
            required: true,
            min: 0
        },
        seatsAvailable: {
            type: Number,
            required: true,
            min: 0
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);


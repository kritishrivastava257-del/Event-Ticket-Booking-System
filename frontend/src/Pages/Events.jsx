
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Events() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [tickets, setTickets] = useState(1);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingMessage, setBookingMessage] = useState("");

    const user = JSON.parse(localStorage.getItem("user") || "null");

    const fetchEvents = async () => {
        try {
            const response = await api.get("/events");
            setEvents(response.data.events || []);
        } catch (err) {
            setError("Unable to fetch events.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const openBooking = (event) => {
        setSelectedEvent(event);
        setTickets(1);
        setBookingMessage("");
    };

    const handleBooking = async (e) => {
        e.preventDefault();

        if (!user) {
            setBookingMessage("Please login before booking tickets.");
            return;
        }

        if (!Number.isInteger(Number(tickets)) ||
            Number(tickets) < 1 ||
            Number(tickets) > selectedEvent.seatsAvailable) {
            setBookingMessage("Please enter a valid ticket quantity.");
            return;
        }

        try {
            setBookingLoading(true);
            setBookingMessage("");

            const response = await api.post(
                `/bookings/${selectedEvent._id}`,
                { tickets: Number(tickets) }
            );

            setBookingMessage(
                response.data.message || "Tickets booked successfully!"
            );

            await fetchEvents();

            setTimeout(() => {
                setSelectedEvent(null);
                setBookingMessage("");
            }, 1500);

        } catch (err) {
            setBookingMessage(
                err.response?.data?.message || "Booking failed. Please try again."
            );
        } finally {
            setBookingLoading(false);
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            technology: "bg-blue-100 text-blue-700",
            concert: "bg-purple-100 text-purple-700",
            sports: "bg-green-100 text-green-700",
            conference: "bg-orange-100 text-orange-700",
            theatre: "bg-pink-100 text-pink-700"
        };

        return colors[category?.toLowerCase()] ||
            "bg-gray-100 text-gray-700";
    };

    if (loading) {
        return <p className="p-10 text-center">Loading events...</p>;
    }

    if (error) {
        return <p className="p-10 text-center text-red-500">{error}</p>;
    }

    return (
        <div className="min-h-screen bg-slate-50 px-5 py-10 md:px-12">

            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-600">
                        Discover experiences
                    </p>
                    <h1 className="text-3xl font-extrabold text-slate-900 md:text-4xl">
                        Upcoming Events
                    </h1>
                    <p className="mt-2 text-slate-500">
                        Find events and book your next experience.
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                    <p className="text-sm text-slate-500">Available events</p>
                    <p className="text-2xl font-bold text-slate-900">
                        {events.length}
                    </p>
                </div>
            </div>

            {events.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                    <div className="mb-4 text-5xl">🎟️</div>
                    <h2 className="text-xl font-bold text-slate-800">
                        No events available
                    </h2>
                    <p className="mt-2 text-slate-500">
                        New events will appear here when they are created.
                    </p>
                </div>
            ) : (
                <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
                    {events.map((event) => (
                        <div
                            key={event._id}
                            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                        >
                            <div className="flex h-32 items-center justify-center bg-gradient-to-br from-indigo-600 to-violet-700">
                                <span className="text-6xl">🎫</span>
                            </div>

                            <div className="p-6">
                                <div className="mb-4 flex items-center justify-between gap-2">
                                    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${getCategoryColor(event.category)}`}>
                                        {event.category}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                        {event.eventCode}
                                    </span>
                                </div>

                                <h2 className="mb-4 text-xl font-bold text-slate-900">
                                    {event.name}
                                </h2>

                                <div className="space-y-3 text-sm text-slate-600">
                                    <p>📍 {event.venue}</p>
                                    <p>📅 {formatDate(event.date)}</p>
                                    <p>🪑 {event.seatsAvailable} seats available</p>
                                </div>

                                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Ticket price
                                        </p>
                                        <p className="text-2xl font-extrabold text-slate-900">
                                            ₹{event.price}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => openBooking(event)}
                                        disabled={event.seatsAvailable < 1}
                                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                                    >
                                        {event.seatsAvailable < 1
                                            ? "Sold Out"
                                            : "Book Tickets"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Booking Modal */}
            {selectedEvent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
                    <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">

                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-slate-900">
                                Book Tickets
                            </h2>

                            <button
                                onClick={() => setSelectedEvent(null)}
                                className="text-2xl text-slate-400 hover:text-slate-800"
                            >
                                ×
                            </button>
                        </div>

                        <h3 className="text-lg font-bold text-indigo-700">
                            {selectedEvent.name}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {selectedEvent.venue}
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            {formatDate(selectedEvent.date)}
                        </p>

                        <form onSubmit={handleBooking} className="mt-6 space-y-5">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Number of Tickets
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    max={selectedEvent.seatsAvailable}
                                    value={tickets}
                                    onChange={(e) => setTickets(e.target.value)}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />

                                <p className="mt-1 text-xs text-slate-500">
                                    Maximum {selectedEvent.seatsAvailable} tickets available
                                </p>
                            </div>

                            <div className="rounded-xl bg-indigo-50 p-4">
                                <div className="flex justify-between text-sm text-slate-600">
                                    <span>Price per ticket</span>
                                    <span>₹{selectedEvent.price}</span>
                                </div>

                                <div className="mt-3 flex justify-between text-lg font-bold text-slate-900">
                                    <span>Total Amount</span>
                                    <span>
                                        ₹{(selectedEvent.price * (Number(tickets) || 0)).toLocaleString("en-IN")}
                                    </span>
                                </div>
                            </div>

                            {bookingMessage && (
                                <p className={`rounded-lg p-3 text-sm ${
                                    bookingMessage.toLowerCase().includes("success")
                                        ? "bg-green-100 text-green-700"
                                        : "bg-red-100 text-red-700"
                                }`}>
                                    {bookingMessage}
                                </p>
                            )}

                            <button
                                type="submit"
                                disabled={bookingLoading}
                                className="w-full rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {bookingLoading ? "Booking..." : "Confirm Booking"}
                            </button>

                            <button
                                type="button"
                                onClick={() => setSelectedEvent(null)}
                                className="w-full rounded-lg bg-slate-100 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-200"
                            >
                                Cancel
                            </button>

                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}




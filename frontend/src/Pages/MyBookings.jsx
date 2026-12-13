
import { useEffect, useState } from "react";
import api from "../services/api";

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [cancellingId, setCancellingId] = useState(null);

    const fetchBookings = async () => {
        try {
            const response = await api.get("/bookings/me");
            setBookings(response.data.bookings || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to load bookings."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const handleCancel = async (bookingId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) return;

        try {
            setCancellingId(bookingId);
            setMessage("");

            const response = await api.post(
                `/bookings/${bookingId}/cancel`
            );

            setMessage(
                response.data.message || "Booking cancelled successfully."
            );

            await fetchBookings();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Cancellation failed."
            );
        } finally {
            setCancellingId(null);
        }
    };

    if (loading) {
        return <p className="p-10 text-center">Loading bookings...</p>;
    }

    return (
        <div className="min-h-screen bg-slate-50 px-5 py-10 md:px-12">
            <h1 className="mb-2 text-3xl font-extrabold text-slate-900">
                My Bookings
            </h1>
            <p className="mb-8 text-slate-500">
                View and manage your event tickets.
            </p>

            {message && (
                <p className="mb-5 rounded-lg bg-indigo-50 p-3 text-indigo-700">
                    {message}
                </p>
            )}

            {bookings.length === 0 ? (
                <div className="rounded-xl bg-white p-10 text-center shadow-sm">
                    <p className="text-lg font-semibold text-slate-700">
                        No bookings found.
                    </p>
                    <p className="mt-2 text-slate-500">
                        Your booked tickets will appear here.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {bookings.map((booking) => (
                        <div
                            key={booking._id}
                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                        >
                            <div className="mb-4 flex items-center justify-between">
                                <span className="font-semibold text-indigo-600">
                                    {booking.event?.eventCode || "Event"}
                                </span>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                                        booking.status === "cancelled"
                                            ? "bg-red-100 text-red-700"
                                            : "bg-green-100 text-green-700"
                                    }`}
                                >
                                    {booking.status}
                                </span>
                            </div>

                            <h2 className="mb-3 text-xl font-bold text-slate-900">
                                {booking.event?.name || "Event unavailable"}
                            </h2>

                            <div className="space-y-2 text-sm text-slate-600">
                                <p>📍 {booking.event?.venue}</p>
                                <p>
                                    📅{" "}
                                    {booking.event?.date
                                        ? new Date(
                                              booking.event.date
                                          ).toLocaleString("en-IN")
                                        : "N/A"}
                                </p>
                                <p>🎟️ Tickets: {booking.tickets}</p>
                                <p>
                                    💰 Total: ₹
                                    {booking.totalPrice?.toLocaleString("en-IN")}
                                </p>
                            </div>

                            {booking.status !== "cancelled" && (
                                <button
                                    onClick={() => handleCancel(booking._id)}
                                    disabled={cancellingId === booking._id}
                                    className="mt-6 w-full rounded-lg bg-red-600 px-4 py-3 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {cancellingId === booking._id
                                        ? "Cancelling..."
                                        : "Cancel Booking"}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

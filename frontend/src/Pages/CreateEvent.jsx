
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function CreateEvent() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        eventCode: "",
        name: "",
        venue: "",
        category: "",
        date: "",
        price: "",
        seatsAvailable: ""
    });

    const [message, setMessage] = useState("");
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setSuccess(false);

        if (Object.values(form).some(value => !String(value).trim())) {
            setMessage("Please fill in all fields.");
            return;
        }

        if (
            Number(form.price) < 0 ||
            !Number.isFinite(Number(form.price)) ||
            Number(form.seatsAvailable) <= 0 ||
            !Number.isInteger(Number(form.seatsAvailable))
        ) {
            setMessage("Enter a valid price and positive whole number of seats.");
            return;
        }

        if (new Date(form.date) <= new Date()) {
            setMessage("Please select a future date and time.");
            return;
        }

        try {
            setLoading(true);

            const eventData = {
                ...form,
                date: new Date(form.date).toISOString(),
                price: Number(form.price),
                seatsAvailable: Number(form.seatsAvailable)
            };

            await api.post("/events", eventData);

            setSuccess(true);
            setMessage("Event created successfully!");

            setTimeout(() => navigate("/events"), 1000);
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Unable to create event."
            );
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        { name: "eventCode", label: "Event Code", type: "text", placeholder: "EVT001" },
        { name: "name", label: "Event Name", type: "text", placeholder: "Enter event name" },
        { name: "venue", label: "Venue", type: "text", placeholder: "Enter event location" },
        { name: "category", label: "Category", type: "select" },
        { name: "date", label: "Date and Time", type: "datetime-local" },
        { name: "price", label: "Ticket Price (₹)", type: "number", placeholder: "500" },
        { name: "seatsAvailable", label: "Available Seats", type: "number", placeholder: "100" }
    ];

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100";

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10 md:px-8">
            <div className="mx-auto max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">

                <div className="bg-gradient-to-r from-indigo-700 to-violet-700 px-8 py-8 text-white">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-indigo-200">
                        EventBook Admin
                    </p>
                    <h1 className="text-3xl font-extrabold">Create New Event</h1>
                    <p className="mt-2 text-sm text-indigo-100">
                        Add an event and make it available for booking.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 p-6 md:p-9">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Event Information
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Fill in all the required event details.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        {fields.map((field) => (
                            <div
                                key={field.name}
                                className={
                                    field.name === "name" || field.name === "venue"
                                        ? "md:col-span-2"
                                        : ""
                                }
                            >
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    {field.label}
                                </label>

                                {field.type === "select" ? (
                                    <select
                                        name={field.name}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        required
                                        className={inputClass}
                                    >
                                        <option value="">Select category</option>
                                        <option value="technology">Technology</option>
                                        <option value="concert">Concert</option>
                                        <option value="conference">Conference</option>
                                        <option value="sports">Sports</option>
                                        <option value="theatre">Theatre</option>
                                        <option value="other">Other</option>
                                    </select>
                                ) : (
                                    <input
                                        type={field.type}
                                        name={field.name}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        placeholder={field.placeholder}
                                        required
                                        min={
                                            field.name === "price" ? "0" :
                                            field.name === "seatsAvailable" ? "1" :
                                            undefined
                                        }
                                        step={field.name === "price" ? "0.01" : "1"}
                                        className={inputClass}
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    {message && (
                        <div className={`rounded-xl p-4 text-sm font-medium ${
                            success
                                ? "border border-green-200 bg-green-50 text-green-700"
                                : "border border-red-200 bg-red-50 text-red-700"
                        }`}>
                            {message}
                        </div>
                    )}

                    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={() => navigate("/events")}
                            className="rounded-xl border border-slate-300 px-7 py-3 font-semibold text-slate-600 transition hover:bg-slate-100"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-indigo-600 px-8 py-3 font-semibold text-white shadow-md transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Creating Event..." : "Create Event"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
                  


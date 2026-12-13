
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "null");
    const isAdmin = user?.role === "admin";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
    };

    return (
        <nav className="w-full bg-slate-900 text-white shadow-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">

                <Link
                    to="/events"
                    className="text-2xl font-extrabold tracking-tight"
                >
                    Event<span className="text-indigo-400">Book</span>
                </Link>

                <Link to="/my-bookings">My Bookings</Link>

                <div className="flex items-center gap-6">
                    {isAdmin && (
                        <Link
                            to="/admin/create-event"
                            className="font-medium transition hover:text-indigo-400"
                        >
                            Create Event
                        </Link>
                    )}

                    <button
                        onClick={handleLogout}
                        className="rounded-lg bg-red-500 px-5 py-2 font-semibold transition hover:bg-red-600"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </nav>
    );
}




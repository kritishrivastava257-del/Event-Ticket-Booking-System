
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const endpoint = isLogin ? "/auth/login" : "/auth/register";

            const data = isLogin
                ? { email: form.email, password: form.password }
                : form;

            const response = await api.post(endpoint, data);

            if (isLogin) {
                localStorage.setItem("token", response.data.token);
                localStorage.setItem("user", JSON.stringify(response.data.user));
                navigate("/events");
            } else {
                setMessage("Account created successfully! Please log in.");
                setIsLogin(true);
                setForm({ name: "", email: form.email, password: "" });
            }
        } catch (error) {
            setMessage(error.response?.data?.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 shadow-2xl">

                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-white">
                        Event<span className="text-indigo-400">Ease</span>
                    </h1>
                    <p className="mt-2 text-sm text-slate-400">
                        Your next experience starts here.
                    </p>
                </div>

                <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-800 p-1">
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(true);
                            setMessage("");
                        }}
                        className={`rounded-md py-2 font-medium ${
                            isLogin ? "bg-indigo-600 text-white" : "text-slate-400"
                        }`}
                    >
                        Login
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(false);
                            setMessage("");
                        }}
                        className={`rounded-md py-2 font-medium ${
                            !isLogin ? "bg-indigo-600 text-white" : "text-slate-400"
                        }`}
                    >
                        Register
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <input
                            name="name"
                            placeholder="Full name"
                            value={form.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                        />
                    )}

                    <input
                        type="email"
                        name="email"
                        placeholder="Email address"
                        value={form.email}
                        onChange={handleChange}
                        required
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password (minimum 8 characters)"
                        value={form.password}
                        onChange={handleChange}
                        minLength={8}
                        required
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-indigo-500"
                    />

                    {message && (
                        <p className="text-sm text-amber-400">{message}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {loading ? "Please wait..." : isLogin ? "Login" : "Create account"}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-400">
                    {isLogin ? "New here?" : "Already have an account?"}
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setMessage("");
                        }}
                        className="ml-2 font-semibold text-indigo-400 hover:text-indigo-300"
                    >
                        {isLogin ? "Create account" : "Login"}
                    </button>
                </p>
            </div>
        </div>
    );
}


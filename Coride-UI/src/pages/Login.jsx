import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiService } from "../api/api";

function Login({ onAuth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/home";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.getUsers();
      const users = Array.isArray(response.data) ? response.data : [];
      const matched = users.find(
        (user) =>
          user.email?.toLowerCase() === form.email.toLowerCase() &&
          String(user.password) === String(form.password)
      );

      if (!matched) {
        throw new Error("Invalid credentials.");
      }

      const session = { user: matched, role: matched.role || "PASSENGER" };
      const token = btoa(`${matched.email}:${Date.now()}`);
      localStorage.setItem("coride_session", JSON.stringify(session));
      localStorage.setItem("coride_token", token);
      onAuth?.(session);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white px-8 py-10 shadow-sm">
        <div className="text-center">
          <p className="text-sm font-semibold text-indigo-500">Welcome back</p>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900">Log in to CoRide</h1>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <input
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={update("email")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={update("password")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 disabled:opacity-70"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/signup")}
            className="font-semibold text-indigo-500 hover:text-indigo-600"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

export default Login;

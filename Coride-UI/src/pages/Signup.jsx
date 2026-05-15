import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../api/api";

function Signup({ onAuth }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name || !form.email || !form.password) {
      setError("All fields are required.");
      return;
    }

    setLoading(true);
    try {
      const response = await apiService.signUp({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      const session = {
        user: response.data,
        role: response.data?.role || "PASSENGER",
      };
      const token = btoa(`${form.email}:${Date.now()}`);
      localStorage.setItem("coride_session", JSON.stringify(session));
      localStorage.setItem("coride_token", token);
      onAuth?.(session);
      navigate("/home", { replace: true });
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
          <p className="text-sm font-semibold text-indigo-500">Get started</p>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900">Create your account</h1>
        </div>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <input
            type="text"
            placeholder="Full name"
            value={form.name}
            onChange={update("name")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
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
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="font-semibold text-indigo-500 hover:text-indigo-600"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
}

export default Signup;

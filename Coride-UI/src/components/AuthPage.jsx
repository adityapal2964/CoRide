import { useState } from "react";
import { apiService } from "../api/api";
import Button from "./Button";
import Input from "./Input";
import Card from "./Card";
import Badge from "./Badge";

const NIET_DOMAIN = "@niet.co.in";

function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isNietEmail = (email) => email.toLowerCase().endsWith(NIET_DOMAIN);

  const login = async () => {
    const response = await apiService.getUsers();
    const users = Array.isArray(response.data) ? response.data : [];
    const matched = users.find(
      (u) =>
        u.email?.toLowerCase() === form.email.toLowerCase() &&
        String(u.password) === String(form.password)
    );

    if (!matched) {
      throw new Error("Invalid email/password. Please sign up if needed.");
    }

    onAuthSuccess({
      user: matched,
      // All users can be both riders and drivers
    });
  };

  const signup = async () => {
    const { data } = await apiService.signUp({
      name: form.name,
      email: form.email,
      password: form.password,
    });

    onAuthSuccess({
      user: data,
      // All users can be both riders and drivers
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isNietEmail(form.email)) {
      setError("Only NIET users are allowed. Use an @niet.co.in email.");
      return;
    }

    if (!form.password?.trim()) {
      setError("Password is required.");
      return;
    }

    if (mode === "signup" && !form.name?.trim()) {
      setError("Name is required for sign up.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        await signup();
      } else {
        await login();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-[#22C55E]/10 dark:from-slate-900 dark:via-slate-800 dark:to-[#22C55E]/20 flex items-center justify-center px-4 py-8 transition-colors duration-300">
      <div className="w-full max-w-4xl">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          {/* Left: Branding */}
          <div className="hidden md:flex flex-col justify-center space-y-8">
            <div>
              <h1 className="text-5xl font-bold text-white tracking-tight mb-2">CoRide</h1>
              <p className="text-xl text-gray-300">Sustainable commuting for the NIET community</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-[#22C55E]/20 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#22C55E]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-semibold">Easy Booking</h3>
                  <p className="text-gray-400 text-sm">Request or offer rides with just one click</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-[#22C55E]/20 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#22C55E]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M13 7H7v6h6V7z" />
                    <path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2V2a1 1 0 112 0v1a2 2 0 012 2v2h1a2 2 0 110 4h-1v2h1a2 2 0 110 4h-1v2a2 2 0 01-2 2v1a1 1 0 11-2 0v-1h-2v1a1 1 0 11-2 0v-1h-2v1a1 1 0 11-2 0v-1a2 2 0 01-2-2v-2H2a2 2 0 110-4h1V9H2a2 2 0 110-4h1V3a2 2 0 012-2v-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-semibold">Live Tracking</h3>
                  <p className="text-gray-400 text-sm">Real-time ride status updates and notifications</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-[#22C55E]/20 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-[#22C55E]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a1 1 0 111.414 1.414L5.414 7H15a2 2 0 110 4H5.414l1.05 1.05a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3zM14.95 15.95a1 1 0 11-1.414-1.414L14.586 13H5a2 2 0 110-4h9.586l-1.05-1.05a1 1 0 111.414-1.414l3 3a1 1 0 010 1.414l-3 3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-white font-semibold">Save Money & Time</h3>
                  <p className="text-gray-400 text-sm">Share rides and split costs with colleagues</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Form */}
          <Card className="p-8 shadow-lg">
            {/* Logo for mobile */}
            <div className="md:hidden mb-8">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">CoRide</h1>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-8 bg-gray-100 dark:bg-slate-700 p-1 rounded-lg transition-colors duration-300">
              <button
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all duration-200 ${
                  mode === "login"
                    ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
                className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all duration-200 ${
                  mode === "signup"
                    ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                Sign Up
              </button>
            </div>

            {/* Form */}
            <form onSubmit={submit} className="space-y-5">
              {mode === "signup" && (
                <Input
                  label="Full Name"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => onChange("name", e.target.value)}
                  required
                />
              )}

              <Input
                label="Email Address"
                placeholder="you@niet.co.in"
                type="email"
                value={form.email}
                onChange={(e) => onChange("email", e.target.value)}
                required
              />

              <Input
                label="Password"
                placeholder="••••••••"
                type="password"
                value={form.password}
                onChange={(e) => onChange("password", e.target.value)}
                required
              />

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg transition-colors duration-300">
                  <p className="text-red-700 dark:text-red-400 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={loading}
                loading={loading}
                className="w-full"
              >
                {mode === "signup" ? "Create Account" : "Sign In"}
              </Button>

              {/* Footer */}
              <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                {mode === "login"
                  ? "Don't have an account? "
                  : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === "login" ? "signup" : "login");
                    setError("");
                  }}
                  className="font-semibold text-[#22C55E] hover:text-[#16A34A] transition-colors duration-200"
                >
                  {mode === "login" ? "Sign up" : "Sign in"}
                </button>
              </p>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;

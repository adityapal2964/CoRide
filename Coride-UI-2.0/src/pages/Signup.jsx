import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, ArrowRight, Sparkles } from "lucide-react";
import { apiService } from "../api/api";

function Signup({ onAuth }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const update = (key) => (e) => {
    setForm((p) => ({ ...p, [key]: e.target.value }));
    if (error) setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.password) { setError("All fields are required."); return; }
    setLoading(true);
    try {
      const { data } = await apiService.signUp({ name: form.name, email: form.email, password: form.password });
      const session = { user: data, role: data?.role || "PASSENGER" };
      localStorage.setItem("coride_session", JSON.stringify(session));
      localStorage.setItem("coride_token", btoa(`${form.email}:${Date.now()}`));
      onAuth?.(session);
      navigate("/home", { replace: true });
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const fields = [
    { key: "name", label: "Full Name", type: "text", placeholder: "John Doe", Icon: User, delay: 0.3 },
    { key: "email", label: "Email", type: "email", placeholder: "you@campus.edu", Icon: Mail, delay: 0.4 },
    { key: "password", label: "Password", type: "password", placeholder: "••••••••", Icon: Lock, delay: 0.5 },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left panel — gradient + branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0a0f1e 0%, #111827 40%, #1e293b 100%)" }}>
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, rgba(59,130,246,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.2) 0%, transparent 50%), radial-gradient(circle at 60% 80%, rgba(34,197,94,0.2) 0%, transparent 50%)" }} />
        <div className="relative z-10 flex flex-col justify-center px-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-glow">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <span className="text-3xl font-bold text-white tracking-tight">CoRide</span>
            </div>
            <h2 className="text-5xl font-bold text-white leading-tight max-w-md">
              Start your<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400">journey today.</span>
            </h2>
            <p className="mt-6 text-slate-400 text-base max-w-sm leading-relaxed">
              Join thousands of students sharing rides across campus. It's free, fast, and eco-friendly.
            </p>
            <div className="mt-10 flex gap-6">
              {[{ label: "Active Users", value: "2.4K+" }, { label: "Rides Shared", value: "12K+" }, { label: "CO₂ Saved", value: "3.2T" }].map((s, i) => (
                <motion.div key={s.label} className="glass-card px-5 py-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.15 }}>
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-1">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right panel — signup form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12" style={{ background: "var(--background)" }}>
        <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center"><Sparkles className="w-5 h-5 text-white" /></div>
            <span className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>CoRide</span>
          </div>
          <p className="text-sm font-semibold text-green-500">Get started</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Create your account</h1>
          <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>Join the campus ride-sharing community</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {fields.map(({ key, label, type, placeholder, Icon, delay }) => (
              <motion.div key={key} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay }}>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>{label}</label>
                <div className="relative">
                  <Icon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
                  <input type={type} placeholder={placeholder} value={form[key]} onChange={update(key)} className="input pl-11" id={`signup-${key}`} />
                </div>
              </motion.div>
            ))}
            {error && <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</motion.div>}
            <motion.button type="submit" disabled={loading} className="btn-accent w-full py-3.5 text-base" id="signup-submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              {loading ? <span className="flex items-center gap-2"><motion.span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />Creating...</span> : <span className="flex items-center gap-2">Create Account<ArrowRight className="w-4 h-4" /></span>}
            </motion.button>
          </form>
          <p className="mt-8 text-center text-sm" style={{ color: "var(--text-secondary)" }}>Already have an account?{" "}<button type="button" onClick={() => navigate("/login")} className="font-semibold text-blue-500 hover:text-blue-600 transition-colors" id="signup-to-login">Sign in</button></p>
        </motion.div>
      </div>
    </div>
  );
}

export default Signup;

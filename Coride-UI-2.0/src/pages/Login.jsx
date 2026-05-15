import { useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, Sparkles } from "lucide-react";
import { apiService } from "../api/api";

function CampusScene() {
  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        top: `${Math.random() * 50}%`,
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 4}s`,
        size: Math.random() > 0.7 ? 3 : 2,
      })),
    []
  );

  const buildings = [
    { w: 60, h: 120 }, { w: 45, h: 90 }, { w: 80, h: 160 },
    { w: 50, h: 100 }, { w: 70, h: 140 }, { w: 40, h: 80 },
    { w: 90, h: 180 }, { w: 55, h: 110 }, { w: 65, h: 130 },
  ];

  return (
    <div className="campus-scene">
      {stars.map((s) => (
        <div key={s.id} className="star" style={{ top: s.top, left: s.left, animationDelay: s.delay, width: s.size, height: s.size }} />
      ))}

      <motion.div
        className="absolute top-12 right-16 w-16 h-16 rounded-full"
        style={{ background: "radial-gradient(circle at 35% 35%, #f1f5f9, #cbd5e1 50%, #94a3b8)", boxShadow: "0 0 40px rgba(241,245,249,0.3)" }}
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="absolute bottom-[140px] left-0 right-0 flex items-end gap-1 px-4">
        {buildings.map((b, i) => (
          <motion.div
            key={i}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 * i, duration: 0.6 }}
            className="relative rounded-t flex-shrink-0"
            style={{ width: b.w, height: b.h, background: "#1e293b" }}
          >
            <div className="absolute inset-2 grid grid-cols-3 gap-1">
              {Array.from({ length: Math.floor(b.h / 16) * 3 }, (_, j) => (
                <div key={j} className="rounded-sm" style={{ background: Math.random() > 0.5 ? "rgba(59,130,246,0.25)" : "rgba(251,191,36,0.15)", height: 6 }} />
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="road" />

      <motion.div className="absolute bottom-[72px] z-10" initial={{ x: -120 }} animate={{ x: "calc(100vw + 120px)" }} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}>
        <svg width="80" height="35" viewBox="0 0 80 35">
          <rect x="5" y="12" width="70" height="16" rx="4" fill="#3B82F6" />
          <path d="M20 12 L28 2 L55 2 L62 12" fill="#60A5FA" />
          <rect x="30" y="4" width="10" height="8" rx="1" fill="rgba(147,197,253,0.5)" />
          <rect x="42" y="4" width="12" height="8" rx="1" fill="rgba(147,197,253,0.5)" />
          <circle cx="22" cy="28" r="6" fill="#1e293b" /><circle cx="22" cy="28" r="3" fill="#475569" />
          <circle cx="58" cy="28" r="6" fill="#1e293b" /><circle cx="58" cy="28" r="3" fill="#475569" />
          <rect x="72" y="16" width="4" height="4" rx="1" fill="#FCD34D" />
        </svg>
      </motion.div>

      <motion.div className="absolute bottom-[82px] z-10" initial={{ x: "calc(100vw + 60px)" }} animate={{ x: -60 }} transition={{ duration: 7, repeat: Infinity, ease: "linear", delay: 3 }}>
        <svg width="50" height="30" viewBox="0 0 50 30" style={{ transform: "scaleX(-1)" }}>
          <line x1="15" y1="12" x2="35" y2="12" stroke="#22C55E" strokeWidth="3" />
          <line x1="15" y1="12" x2="10" y2="22" stroke="#22C55E" strokeWidth="2" />
          <line x1="35" y1="12" x2="40" y2="22" stroke="#22C55E" strokeWidth="2" />
          <line x1="25" y1="12" x2="22" y2="4" stroke="#22C55E" strokeWidth="2" />
          <circle cx="22" cy="2" r="3" fill="#86EFAC" />
          <circle cx="10" cy="22" r="6" fill="none" stroke="#64748B" strokeWidth="2" />
          <circle cx="40" cy="22" r="6" fill="none" stroke="#64748B" strokeWidth="2" />
        </svg>
      </motion.div>

      <motion.div className="absolute bottom-[68px] z-10" initial={{ x: -100 }} animate={{ x: "calc(100vw + 100px)" }} transition={{ duration: 14, repeat: Infinity, ease: "linear", delay: 5 }}>
        <svg width="70" height="30" viewBox="0 0 70 30">
          <rect x="5" y="10" width="60" height="14" rx="3" fill="#8B5CF6" />
          <path d="M18 10 L24 2 L48 2 L54 10" fill="#A78BFA" />
          <circle cx="18" cy="24" r="5" fill="#1e293b" /><circle cx="18" cy="24" r="2.5" fill="#475569" />
          <circle cx="52" cy="24" r="5" fill="#1e293b" /><circle cx="52" cy="24" r="2.5" fill="#475569" />
        </svg>
      </motion.div>

      <div className="absolute top-10 left-10 z-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-glow">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">CoRide</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight max-w-xs">
            Your campus,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">connected.</span>
          </h2>
          <p className="mt-4 text-slate-400 text-sm max-w-xs leading-relaxed">
            Share rides with fellow students. Save money, reduce emissions, and make new connections.
          </p>
        </motion.div>
      </div>

      <motion.div className="absolute bottom-52 left-10 z-20 glass-card px-4 py-3 flex items-center gap-3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2, duration: 0.6 }}>
        <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        </div>
        <div>
          <p className="text-xs text-slate-400">Active rides</p>
          <p className="text-sm font-semibold text-white">24 near you</p>
        </div>
      </motion.div>
    </div>
  );
}

function Login({ onAuth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/home";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });

  const update = (key) => (e) => {
    setForm((p) => ({ ...p, [key]: e.target.value }));
    if (error) setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("Email and password are required."); return; }
    setLoading(true);
    try {
      const { data } = await apiService.getUsers();
      const users = Array.isArray(data) ? data : [];
      const matched = users.find((u) => u.email?.toLowerCase() === form.email.toLowerCase() && String(u.password) === String(form.password));
      if (!matched) throw new Error("Invalid credentials.");
      const session = { user: matched, role: matched.role || "PASSENGER" };
      localStorage.setItem("coride_session", JSON.stringify(session));
      localStorage.setItem("coride_token", btoa(`${matched.email}:${Date.now()}`));
      onAuth?.(session);
      navigate(redirectTo, { replace: true });
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:block lg:w-1/2 xl:w-[55%] relative"><CampusScene /></div>
      <div className="flex-1 flex items-center justify-center px-6 py-12" style={{ background: "var(--background)" }}>
        <motion.div className="w-full max-w-md" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center"><Sparkles className="w-5 h-5 text-white" /></div>
            <span className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>CoRide</span>
          </div>
          <p className="text-sm font-semibold text-blue-500">Welcome back</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Sign in to CoRide</h1>
          <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>Enter your credentials to access your account</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
                <input type="email" placeholder="erp@niet.co.in" value={form.email} onChange={update("email")} className="input pl-11" id="login-email" />
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
                <input type="password" placeholder="••••••••" value={form.password} onChange={update("password")} className="input pl-11" id="login-password" />
              </div>
            </motion.div>
            {error && <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</motion.div>}
            <motion.button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base" id="login-submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              {loading ? <span className="flex items-center gap-2"><motion.span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />Signing in...</span> : <span className="flex items-center gap-2">Sign In<ArrowRight className="w-4 h-4" /></span>}
            </motion.button>
          </form>
          <p className="mt-8 text-center text-sm" style={{ color: "var(--text-secondary)" }}>Don&apos;t have an account?{" "}<button type="button" onClick={() => navigate("/signup")} className="font-semibold text-blue-500 hover:text-blue-600 transition-colors" id="login-to-signup">Create one</button></p>
        </motion.div>
      </div>
    </div>
  );
}

export default Login;

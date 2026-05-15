import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, FileText, Save, LogOut, Ticket, Car, Star, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { apiService } from "../api/api";
import StatsCard from "../components/ui/StatsCard";
import StatusBadge from "../components/ui/StatusBadge";

const formatDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

function Profile({ session, onSignOut }) {
  const user = session?.user || {};
  const [stats, setStats] = useState({ booked: 0, offered: 0, rating: "—" });
  const [form, setForm] = useState({ phoneNumber: "", bio: "" });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [pendingMessage, setPendingMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setForm({ phoneNumber: user.phoneNumber || "", bio: user.bio || "" });
    setStats((p) => ({ ...p, rating: user.rating ?? p.rating }));
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const loadStats = async () => {
      setLoading(true); setMessage("");
      try {
        const { data } = await apiService.getUserActivity(user.id);
        const booked = Array.isArray(data?.requestedBookings) ? data.requestedBookings.length : 0;
        const offered = Array.isArray(data?.hostedRides) ? data.hostedRides.length : 0;
        setStats((p) => ({ ...p, booked, offered }));
      } catch (error) { setMessage(error.message); } finally { setLoading(false); }
    };
    loadStats();
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    const loadPending = async () => {
      setPendingMessage("");
      try {
        const { data } = await apiService.getPassengerBookings(user.id);
        const bookings = Array.isArray(data) ? data : [];
        setPendingRequests(bookings.filter((b) => b.status === "PENDING"));
      } catch (error) { setPendingRequests([]); setPendingMessage(error.message); }
    };
    loadPending();
  }, [user?.id]);

  const handleChange = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const handleSave = async () => {
    if (!user?.id) return;
    setLoading(true); setMessage(""); setSaveSuccess(false);
    try {
      await apiService.updateUser(user.id, { ...user, phoneNumber: form.phoneNumber, bio: form.bio });
      setMessage("Profile updated successfully."); setSaveSuccess(true);
    } catch (error) { setMessage(error.message); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-semibold text-blue-500">Profile</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Account settings</h1>
      </motion.div>

      {/* Profile card */}
      <motion.section className="card p-6" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-2xl font-bold shadow-glow-sm">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{user.name || "User"}</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>{user.email || "user@coride.com"}</p>
            </div>
          </div>
          <span className="badge-info text-xs">{session?.role || "Passenger"}</span>
        </div>
      </motion.section>

      {/* Stats */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard icon={Ticket} label="Rides Booked" value={stats.booked} delay={0.15} />
        <StatsCard icon={Car} label="Rides Offered" value={stats.offered} delay={0.2} />
        <StatsCard icon={Star} label="Rating" value={stats.rating} delay={0.25} />
      </section>

      {/* Pending requests */}
      {(pendingRequests.length > 0 || pendingMessage) && (
        <motion.section className="card p-6 space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h2 className="heading-sm flex items-center gap-2"><Clock className="w-5 h-5 text-amber-500" /> Pending Requests</h2>
          {pendingMessage && <div className="rounded-xl p-3 text-sm" style={{ background: "var(--surface-raised)", color: "var(--text-secondary)" }}>{pendingMessage}</div>}
          {pendingRequests.map((booking, i) => (
            <motion.div key={booking.id} className="rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3" style={{ background: "var(--surface-raised)" }} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{booking.ride?.startPoint} → {booking.ride?.destination}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{formatDateTime(booking.ride?.startTime)} · {booking.ride?.driver?.name || "Driver"}</p>
              </div>
              <StatusBadge status="PENDING" />
            </motion.div>
          ))}
        </motion.section>
      )}

      {pendingRequests.length === 0 && !pendingMessage && <p className="text-sm" style={{ color: "var(--text-muted)" }}>No pending requests</p>}

      {/* Edit form */}
      <motion.section className="card p-6 space-y-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <h2 className="heading-sm">Edit Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <input type="text" placeholder="+91 98765 43210" value={form.phoneNumber} onChange={handleChange("phoneNumber")} className="input pl-10" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Bio</label>
            <div className="relative">
              <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <input type="text" placeholder="Tell riders about yourself" value={form.bio} onChange={handleChange("bio")} className="input pl-10" />
            </div>
          </div>
        </div>

        <AnimatePresence>
          {message && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${saveSuccess ? "border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400" : "border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400"}`}>
              {saveSuccess ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />} {message}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col sm:flex-row gap-3">
          <motion.button type="button" onClick={handleSave} disabled={loading} className="btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Save className="w-4 h-4" /> Save Changes
          </motion.button>
          <motion.button type="button" onClick={onSignOut} className="btn flex items-center gap-2 px-5 py-3 border border-red-300 dark:border-red-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10" whileTap={{ scale: 0.98 }}>
            <LogOut className="w-4 h-4" /> Sign Out
          </motion.button>
        </div>
      </motion.section>
    </div>
  );
}

export default Profile;

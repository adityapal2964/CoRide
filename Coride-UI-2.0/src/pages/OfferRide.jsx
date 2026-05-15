import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Calendar, Car, Users, DollarSign, Send, CheckCircle, AlertCircle } from "lucide-react";
import { apiService } from "../api/api";
import LocationSearchInput from "../components/ui/LocationSearchInput";

const initialForm = { startPoint: "", destination: "", startLatitude: "", startLongitude: "", endLatitude: "", endLongitude: "", startTime: "", availableSeats: "1", price: "", vehicle: "" };

const toBackendLocation = (latitude, longitude) => {
  const lat = Number(latitude); const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { x: lng, y: lat };
};

const toLocalDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

function OfferRide({ driverId, onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const update = (key) => (e) => setForm((p) => ({ ...p, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault(); e.stopPropagation();
    setMessage(""); setSuccess(false);
    const required = [form.startPoint, form.destination, form.startLatitude, form.startLongitude, form.endLatitude, form.endLongitude, form.startTime, form.availableSeats];
    if (required.some((v) => v === "")) { setMessage("Please complete all required fields."); return; }
    const startLocation = toBackendLocation(form.startLatitude, form.startLongitude);
    const endLocation = toBackendLocation(form.endLatitude, form.endLongitude);
    if (!startLocation || !endLocation) { setMessage("Please provide valid coordinates."); return; }
    const payload = { driver: { id: driverId }, startPoint: form.startPoint, destination: form.destination, startLocation, endLocation, startTime: toLocalDateTime(form.startTime), availableSeats: Number(form.availableSeats) };
    setLoading(true);
    try {
      await apiService.createRide(payload);
      setMessage("Ride published successfully!"); setSuccess(true); setForm(initialForm);
      if (onCreated) await onCreated();
    } catch (error) { setMessage(error.message); } finally { setLoading(false); }
  };

  const sections = [
    {
      title: "Route", subtitle: "Required", icon: MapPin, color: "from-blue-500 to-blue-600",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LocationSearchInput placeholder="Pickup location" value={form.startPoint} onChange={(v) => setForm((p) => ({ ...p, startPoint: v }))} onLocationSelect={({ lat, lng, address }) => setForm((p) => ({ ...p, startPoint: address, startLatitude: String(lat), startLongitude: String(lng) }))} />
          <LocationSearchInput placeholder="Destination" value={form.destination} onChange={(v) => setForm((p) => ({ ...p, destination: v }))} onLocationSelect={({ lat, lng, address }) => setForm((p) => ({ ...p, destination: address, endLatitude: String(lat), endLongitude: String(lng) }))} />
        </div>
      ),
    },
    {
      title: "Schedule", subtitle: "Required", icon: Calendar, color: "from-purple-500 to-purple-600",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Departure</label>
            <input type="datetime-local" value={form.startTime} onChange={update("startTime")} className="input" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Seats</label>
            <div className="relative">
              <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <input type="number" min="1" max="10" placeholder="Available seats" value={form.availableSeats} onChange={update("availableSeats")} className="input pl-10" />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Details", subtitle: "Optional", icon: Car, color: "from-green-500 to-emerald-600",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Vehicle</label>
            <div className="relative">
              <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <input type="text" placeholder="e.g. Hyundai Creta" value={form.vehicle} onChange={update("vehicle")} className="input pl-10" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "var(--text-muted)" }}>Price</label>
            <div className="relative">
              <DollarSign className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
              <input type="number" step="any" placeholder="Price per seat" value={form.price} onChange={update("price")} className="input pl-10" />
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <form onSubmit={submit} onKeyDown={(e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault(); }} className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-semibold text-blue-500">Offer a Ride</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Share your route</h1>
      </motion.div>

      {sections.map((s, i) => (
        <motion.section key={s.title} className="card p-6 space-y-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * (i + 1) }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                <s.icon className="w-4.5 h-4.5 text-white" />
              </div>
              <h2 className="heading-sm">{s.title}</h2>
            </div>
            <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{s.subtitle}</span>
          </div>
          {s.content}
        </motion.section>
      ))}

      <AnimatePresence>
        {message && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${success ? "border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400" : "border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400"}`}>
            {success ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />} {message}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
        {loading ? <span className="flex items-center gap-2"><motion.span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />Publishing...</span> : <span className="flex items-center gap-2"><Send className="w-4 h-4" />Publish Ride</span>}
      </motion.button>
    </form>
  );
}

export default OfferRide;

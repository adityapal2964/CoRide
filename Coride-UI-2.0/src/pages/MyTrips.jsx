import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Ticket, Car } from "lucide-react";
import { apiService } from "../api/api";
import RideCard from "../components/ui/RideCard";
import StatusBadge from "../components/ui/StatusBadge";
import EmptyState from "../components/ui/EmptyState";

const formatDateTime = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const tabs = [
  { key: "Booked", label: "Booked", icon: Ticket },
  { key: "Offered", label: "Offered", icon: Car },
];

function MyTrips() {
  const [activeTab, setActiveTab] = useState("Booked");
  const [bookedTrips, setBookedTrips] = useState([]);
  const [offeredTrips, setOfferedTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("coride_session");
    const session = raw ? JSON.parse(raw) : null;
    const userId = session?.user?.id;
    if (!userId) { setMessage("Please sign in to view your trips."); return; }

    const loadActivity = async () => {
      setLoading(true); setMessage("");
      try {
        const { data } = await apiService.getUserActivity(userId);
        setBookedTrips(Array.isArray(data?.requestedBookings) ? data.requestedBookings : []);
        setOfferedTrips(Array.isArray(data?.hostedRides) ? data.hostedRides : []);
      } catch (error) { setMessage(error.message); } finally { setLoading(false); }
    };
    loadActivity();
  }, []);

  const trips = activeTab === "Booked" ? bookedTrips : offeredTrips;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-semibold text-blue-500">My Trips</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Your ride history</h1>
      </motion.div>

      {/* Tabs */}
      <motion.div className="flex items-center gap-2 p-1 rounded-xl w-fit" style={{ background: "var(--surface-raised)" }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        {tabs.map((tab) => {
          const isActive = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`relative flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors ${isActive ? "text-white" : ""}`}
              style={!isActive ? { color: "var(--text-secondary)" } : undefined}
            >
              {isActive && (
                <motion.div
                  layoutId="trip-tab"
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 shadow-glow-sm"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2"><tab.icon className="w-4 h-4" />{tab.label}</span>
            </button>
          );
        })}
      </motion.div>

      {message && <div className="card p-4 text-sm" style={{ color: "var(--text-secondary)" }}>{message}</div>}

      {loading && (
        <div className="flex items-center gap-2 text-sm py-8 justify-center" style={{ color: "var(--text-muted)" }}>
          <motion.span className="w-5 h-5 border-2 rounded-full" style={{ borderColor: "var(--border)", borderTopColor: "var(--secondary)" }} animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
          Loading trips...
        </div>
      )}

      {!loading && trips.length === 0 && (
        <EmptyState
          title="No trips yet"
          message={`Trips you ${activeTab === "Booked" ? "book" : "offer"} will appear here.`}
          icon={activeTab === "Booked" ? Ticket : Car}
        />
      )}

      <motion.section className="space-y-3" layout>
        {trips.map((trip, i) => {
          const ride = trip?.ride || trip;
          const seatCount = activeTab === "Booked" ? trip?.seatsRequested : ride?.availableSeats;
          const statusLabel = activeTab === "Booked" ? trip?.status : "Published";
          return (
            <motion.div
              key={trip.id}
              className="card p-5"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              whileHover={{ y: -2 }}
              layout
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {(ride?.driver?.name || "R").charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{ride?.driver?.name || "Driver"}</p>
                    <StatusBadge status={statusLabel} />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center pt-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                      <div className="w-px h-8" style={{ borderLeft: "1px dashed var(--border)" }} />
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--accent)" }} />
                    </div>
                    <div className="space-y-3 min-w-0">
                      <div><p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Pickup</p><p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{ride?.startPoint}</p></div>
                      <div><p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Drop-off</p><p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{ride?.destination}</p></div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 flex-shrink-0">
                  <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{formatDateTime(ride?.startTime)}</p>
                  <span className="badge-info">{seatCount} {seatCount === 1 ? "seat" : "seats"}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.section>
    </div>
  );
}

export default MyTrips;

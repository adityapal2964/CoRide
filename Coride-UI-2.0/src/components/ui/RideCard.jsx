import { motion } from "framer-motion";
import { Clock, Users, Car } from "lucide-react";

const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const getPriceLabel = (ride) => {
  const raw = ride?.price ?? ride?.fare ?? ride?.cost;
  if (raw === null || raw === undefined || raw === "") return "₹—";
  const num = Number(raw);
  return Number.isFinite(num) ? `₹${num}` : "₹—";
};

function RideCard({ ride, actionLabel, onAction, index = 0 }) {
  const driverName = ride?.driver?.name || "Driver";
  const initial = driverName.charAt(0).toUpperCase();

  return (
    <motion.div
      className="card-hover p-5"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      whileHover={{ y: -3 }}
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-5">
        {/* Driver avatar */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-sm font-bold flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: "var(--text-primary)" }}>{driverName}</p>
            {ride.vehicle && <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{ride.vehicle}</p>}
          </div>
        </div>

        {/* Route */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3">
            <div className="flex flex-col items-center pt-1">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <div className="w-px h-8 bg-gradient-to-b from-blue-500/50 to-transparent" style={{ borderLeft: "1px dashed var(--border)" }} />
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--accent)" }} />
            </div>
            <div className="space-y-3 min-w-0">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Pickup</p>
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{ride.startPoint}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Drop-off</p>
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>{ride.destination}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
              <Clock className="w-3.5 h-3.5" />
              {formatDateTime(ride.startTime)}
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                <Users className="w-3.5 h-3.5" />
                {ride.availableSeats} seats
              </span>
              {ride.vehicle && (
                <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                  <Car className="w-3.5 h-3.5" />
                  {ride.vehicle}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{getPriceLabel(ride)}</span>
            {actionLabel && onAction && (
              <motion.button
                type="button"
                onClick={() => onAction(ride)}
                className="btn-primary px-4 py-2 text-sm"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {actionLabel}
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export { formatDateTime, getPriceLabel };
export default RideCard;

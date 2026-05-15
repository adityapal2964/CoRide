import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function StatsCard({ icon: Icon, label, value, delay = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);
  const numericValue = typeof value === "number" ? value : parseInt(value, 10);
  const isNumeric = Number.isFinite(numericValue);

  useEffect(() => {
    if (!isNumeric) return;
    let start = 0;
    const end = numericValue;
    if (end === 0) return;
    const duration = 800;
    const stepTime = Math.max(Math.floor(duration / end), 20);
    const timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start >= end) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [numericValue, isNumeric]);

  return (
    <motion.div
      className="card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
    >
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
            <Icon className="w-5 h-5 text-blue-500" />
          </div>
        )}
        <div>
          <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
          <p className="text-2xl font-bold mt-0.5" style={{ color: "var(--text-primary)" }}>
            {isNumeric ? displayValue : value}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default StatsCard;

import { motion } from "framer-motion";

const statusMap = {
  PENDING: { label: "Pending", className: "badge-pending" },
  ACCEPTED: { label: "Accepted", className: "badge-accepted" },
  REJECTED: { label: "Rejected", className: "badge-rejected" },
  COMPLETED: { label: "Completed", className: "badge-completed" },
  Published: { label: "Published", className: "badge-info" },
};

function StatusBadge({ status }) {
  const config = statusMap[status] || { label: status || "Unknown", className: "badge" };

  return (
    <motion.span
      className={config.className}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
      {config.label}
    </motion.span>
  );
}

export default StatusBadge;

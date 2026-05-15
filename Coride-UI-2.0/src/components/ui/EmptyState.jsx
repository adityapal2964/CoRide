import { motion } from "framer-motion";
import { PackageOpen } from "lucide-react";

function EmptyState({ title = "Nothing here yet", message = "", action, onAction, icon: Icon = PackageOpen }) {
  return (
    <motion.div
      className="card px-8 py-16 text-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        className="mx-auto w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Icon className="w-8 h-8 text-blue-500" />
      </motion.div>
      <h3 className="mt-5 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>{title}</h3>
      {message && <p className="mt-2 text-sm max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>{message}</p>}
      {action && onAction && (
        <motion.button
          type="button"
          onClick={onAction}
          className="btn-primary mt-6"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {action}
        </motion.button>
      )}
    </motion.div>
  );
}

export default EmptyState;

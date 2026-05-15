import { motion, AnimatePresence } from "framer-motion";
import { Check, X, Bell } from "lucide-react";

function NotificationToast({ request, onAccept, onDecline }) {
  if (!request) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="fixed bottom-6 right-6 z-50 w-96 max-w-[90vw] rounded-2xl shadow-xl border p-5"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-4.5 h-4.5 text-amber-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              {request.booking?.passenger?.name || "Passenger"} wants to join
            </p>
            <p className="mt-0.5 text-xs truncate" style={{ color: "var(--text-muted)" }}>
              {request.ride?.startPoint} → {request.ride?.destination}
            </p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <motion.button
            type="button"
            onClick={() => onAccept(request.booking.id)}
            className="btn flex-1 px-4 py-2 bg-green-500 text-white text-sm hover:bg-green-600"
            whileTap={{ scale: 0.97 }}
          >
            <Check className="w-4 h-4" /> Accept
          </motion.button>
          <motion.button
            type="button"
            onClick={() => onDecline(request.booking.id)}
            className="btn flex-1 px-4 py-2 border border-red-300 dark:border-red-800 text-red-500 text-sm hover:bg-red-50 dark:hover:bg-red-900/10"
            whileTap={{ scale: 0.97 }}
          >
            <X className="w-4 h-4" /> Decline
          </motion.button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export default NotificationToast;

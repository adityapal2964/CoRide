import { Outlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import Sidebar from "./Sidebar";

const pageTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.3, ease: "easeOut" },
};

function AppShell({ activeView, onNavigate, onSignOut, message, pendingMessage, loading, pendingRequests, onPendingAction }) {
  return (
    <div className="min-h-screen flex" style={{ background: "var(--background)" }}>
      <Sidebar activeItem={activeView} onNavigate={onNavigate} onSignOut={onSignOut} />

      <main className="flex-1 ml-[260px]">
        <div className="px-8 py-8 max-w-6xl mx-auto space-y-6">
          <AnimatePresence mode="wait">
            {message && (
              <motion.div key="error-msg" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
                {message}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {pendingMessage && (
              <motion.div key="pending-msg" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="rounded-xl border border-amber-200 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-900/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
                {pendingMessage}
              </motion.div>
            )}
          </AnimatePresence>

          {loading && (
            <div className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
              <motion.span className="w-4 h-4 border-2 rounded-full" style={{ borderColor: "var(--border)", borderTopColor: "var(--secondary)" }} animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
              Loading...
            </div>
          )}

          <motion.div key={activeView} {...pageTransition}>
            <Outlet />
          </motion.div>
        </div>
      </main>

      {/* Pending request toast */}
      <AnimatePresence>
        {pendingRequests.length > 0 && (
          <motion.div
            key="pending-toast"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-6 right-6 z-50 w-96 max-w-[90vw] rounded-2xl shadow-xl border p-5"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {pendingRequests[0].booking?.passenger?.name || "Passenger"} wants to join your ride
                </p>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
                  {pendingRequests[0].ride?.startPoint} → {pendingRequests[0].ride?.destination}
                </p>
              </div>
              <span className="badge-pending">Pending</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <motion.button
                type="button"
                onClick={() => onPendingAction(pendingRequests[0].booking.id, "accept")}
                className="btn flex-1 px-4 py-2 bg-green-500 text-white text-sm hover:bg-green-600"
                whileTap={{ scale: 0.97 }}
              >
                <Check className="w-4 h-4" /> Accept
              </motion.button>
              <motion.button
                type="button"
                onClick={() => onPendingAction(pendingRequests[0].booking.id, "decline")}
                className="btn flex-1 px-4 py-2 border border-red-300 dark:border-red-800 text-red-500 text-sm hover:bg-red-50 dark:hover:bg-red-900/10"
                whileTap={{ scale: 0.97 }}
              >
                <X className="w-4 h-4" /> Decline
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AppShell;

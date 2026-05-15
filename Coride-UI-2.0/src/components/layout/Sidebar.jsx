import { motion } from "framer-motion";
import { Home, Search, PlusCircle, MapPinned, UserCircle, LogOut, Sparkles, Sun, Moon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

const navItems = [
  { label: "Home", icon: Home },
  { label: "Find Rides", icon: Search },
  { label: "Offer a Ride", icon: PlusCircle },
  { label: "My Trips", icon: MapPinned },
  { label: "Profile", icon: UserCircle },
];

function Sidebar({ activeItem, onNavigate, onSignOut }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <aside className="fixed inset-y-0 left-0 w-[260px] z-40 flex flex-col border-r" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      {/* Brand */}
      <div className="px-6 py-6 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <motion.div
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-glow-sm"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </motion.div>
          <span className="text-xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>CoRide</span>
          <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-500">2.0</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ label, icon: Icon }) => {
          const isActive = label === activeItem;
          return (
            <motion.button
              key={label}
              type="button"
              onClick={() => onNavigate(label)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors relative ${
                isActive ? "text-white" : ""
              }`}
              style={!isActive ? { color: "var(--text-secondary)" } : undefined}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 shadow-glow-sm"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-3">
                <Icon className="w-[18px] h-[18px]" />
                {label}
              </span>
            </motion.button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t space-y-1" style={{ borderColor: "var(--border)" }}>
        <button
          type="button"
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors hover:opacity-80"
          style={{ color: "var(--text-secondary)" }}
        >
          {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
          {isDark ? "Light Mode" : "Dark Mode"}
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;

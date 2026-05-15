import { useEffect, useState } from "react";
import { MapPin, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function LocationSearchInput({ label, placeholder, value, onLocationSelect, onChange }) {
  const [inputValue, setInputValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => { setInputValue(value || ""); }, [value]);

  useEffect(() => {
    const query = inputValue.trim();
    if (query.length < 2) { setSuggestions([]); return; }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=8&countrycodes=in&q=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );
        const data = await response.json();
        const mapped = (Array.isArray(data) ? data : [])
          .map((item, index) => {
            const lat = Number(item?.lat);
            const lng = Number(item?.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            const address = item?.display_name || "";
            if (!address) return null;
            return { id: `${item?.place_id || index}-${lat}-${lng}`, address, lat, lng };
          })
          .filter(Boolean);
        setSuggestions(mapped);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      } finally { setLoading(false); }
    }, 250);

    return () => { clearTimeout(timeout); controller.abort(); };
  }, [inputValue]);

  const showSuggestions = focused && suggestions.length > 0;

  return (
    <div className="relative z-[9999] w-full">
      {label && <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{label}</label>}
      <div className="relative">
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "var(--text-muted)" }} />
        <input
          value={inputValue}
          onChange={(e) => { setInputValue(e.target.value); onChange?.(e.target.value); }}
          onFocus={() => setFocused(true)}
          onBlur={() => { setTimeout(() => setFocused(false), 150); }}
          placeholder={placeholder}
          className="input pl-10 pr-10"
        />
        {loading && <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin" style={{ color: "var(--text-muted)" }} />}
      </div>

      <AnimatePresence>
        {showSuggestions && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 z-[9999] mt-1.5 max-h-56 overflow-auto rounded-xl border shadow-xl py-1"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            {suggestions.map((s, i) => (
              <motion.li
                key={s.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setInputValue(s.address);
                    setSuggestions([]);
                    onLocationSelect?.({ lat: s.lat, lng: s.lng, address: s.address });
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm transition-colors flex items-start gap-3 hover:bg-blue-50 dark:hover:bg-blue-900/10"
                >
                  <MapPin className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-blue-500" />
                  <span className="font-medium" style={{ color: "var(--text-primary)" }}>{s.address}</span>
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LocationSearchInput;

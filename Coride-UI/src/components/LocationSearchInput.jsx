import { useEffect, useState } from "react";

function LocationSearchInput({ label, placeholder, value, onLocationSelect, onChange }) {
  const [inputValue, setInputValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  useEffect(() => {
    const query = inputValue.trim();
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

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
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
              return null;
            }

            const address = item?.display_name || "";
            if (!address) {
              return null;
            }

            return {
              id: `${item?.place_id || index}-${lat}-${lng}`,
              address,
              lat,
              lng,
            };
          })
          .filter(Boolean);

        setSuggestions(mapped);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [inputValue]);

  const showSuggestions = focused && suggestions.length > 0;

  return (
    <div className="relative z-[9999] w-full">
      {label ? (
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </label>
      ) : null}
      <input
        value={inputValue}
        onChange={(e) => {
          setInputValue(e.target.value);
          onChange?.(e.target.value);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setTimeout(() => {
            setFocused(false);
          }, 120);
        }}
        placeholder={placeholder}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none ring-brand-200 focus:ring"
      />

      {loading && <p className="mt-1 text-xs text-slate-500">Searching places...</p>}

      {showSuggestions && (
        <ul className="absolute left-0 right-0 z-[9999] mt-1 max-h-56 w-full overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-2xl">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id}>
              <button
                type="button"
                onClick={() => {
                  setInputValue(suggestion.address);
                  setSuggestions([]);
                  onLocationSelect?.({
                    lat: suggestion.lat,
                    lng: suggestion.lng,
                    address: suggestion.address,
                  });
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                <span className="block font-medium text-slate-800">{suggestion.address}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LocationSearchInput;

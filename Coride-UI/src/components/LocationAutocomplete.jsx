import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

/**
 * LocationAutocomplete Component
 * 
 * Features:
 * - Real-time location search using OpenStreetMap Nominatim API
 * - Debounced search requests for performance
 * - Dropdown with location suggestions
 * - Captures latitude and longitude on selection
 * - Handles edge cases (empty queries, API errors)
 * 
 * @param {string} placeholder - Input placeholder text
 * @param {string} value - Current input value
 * @param {function} onChange - Called when input changes
 * @param {function} onLocationSelect - Called when location is selected with { address, lat, lng }
 * @param {React.Component} icon - Icon component to display in input
 */
function LocationAutocomplete({ placeholder, value, onChange, onLocationSelect, icon: Icon }) {
  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const debounceTimer = useRef(null);
  const inputRef = useRef(null);

  // Nominatim API configuration
  const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';
  const SEARCH_TIMEOUT = 500; // ms
  const MIN_SEARCH_LENGTH = 2;

  /**
   * Fetch location suggestions from Nominatim API
   * Uses searchParams to filter for addresses only
   */
  const fetchLocationSuggestions = async (query) => {
    if (!query || query.trim().length < MIN_SEARCH_LENGTH) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      // Request with timeout
      const response = await axios.get(NOMINATIM_BASE_URL, {
        params: {
          q: query,
          format: 'json',
          limit: 8,
          addressdetails: 1,
          extratags: 1,
          // Bias results towards India (adjust coordinates as needed)
          bounded: 0,
          // Optional: Limit to specific countries
          // countrycodes: 'in',
        },
        timeout: 5000,
        headers: {
          'User-Agent': 'CoRideApp/1.0',
        },
      });

      if (response.data && Array.isArray(response.data)) {
        const formattedSuggestions = response.data.map((item) => ({
          address: item.display_name,
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          placeId: item.place_id,
          importance: item.importance || 0,
          // Extract detailed address info if available
          county: item.address?.county || '',
          city: item.address?.city || item.address?.town || '',
          state: item.address?.state || '',
          country: item.address?.country || '',
        }));

        // Sort by importance
        formattedSuggestions.sort((a, b) => b.importance - a.importance);
        setSuggestions(formattedSuggestions);
        setIsOpen(true);
      } else {
        setSuggestions([]);
      }
    } catch (err) {
      console.error('Nominatim API error:', err);
      setError('Failed to fetch locations. Please try again.');
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle input change with debouncing
   * Prevents excessive API calls while user is typing
   */
  const handleInputChange = (e) => {
    const inputValue = e.target.value;
    onChange(inputValue);

    // Clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Set new timer for API call
    debounceTimer.current = setTimeout(() => {
      fetchLocationSuggestions(inputValue);
    }, SEARCH_TIMEOUT);
  };

  /**
   * Handle location selection from dropdown
   */
  const handleLocationSelect = (location) => {
    onChange(location.address);
    onLocationSelect({
      address: location.address,
      lat: location.lat,
      lng: location.lng,
      city: location.city,
      state: location.state,
      country: location.country,
    });
    setSuggestions([]);
    setIsOpen(false);
  };

  /**
   * Handle input focus
   */
  const handleInputFocus = () => {
    if (suggestions.length > 0) {
      setIsOpen(true);
    }
  };

  /**
   * Handle input blur (close dropdown with delay for click handling)
   */
  const handleInputBlur = () => {
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  /**
   * Handle keyboard navigation
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <div className="relative w-full">
      {/* Input Field */}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500">
            <Icon />
          </div>
        )}
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          onKeyDown={handleKeyDown}
          className={`w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
            bg-white dark:bg-slate-700 text-gray-900 dark:text-white
            placeholder-gray-500 dark:placeholder-gray-400
            focus:outline-none focus:ring-2 focus:ring-[#22C55E] focus:border-transparent
            transition-all duration-200
            ${loading ? 'pr-10' : ''}`}
          autoComplete="off"
        />

        {/* Loading Indicator */}
        {loading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-700
          border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-[1002]
          max-h-96 overflow-y-auto">
          {suggestions.map((location, index) => (
            <button
              key={location.placeId || index}
              onClick={() => handleLocationSelect(location)}
              className="w-full text-left px-4 py-3 hover:bg-gray-100 dark:hover:bg-slate-600
                transition-colors duration-150 border-b border-gray-100 dark:border-slate-600
                last:border-b-0 focus:outline-none focus:bg-gray-100 dark:focus:bg-slate-600"
            >
              <div className="flex items-start gap-3">
                {/* Location Icon */}
                <svg className="w-5 h-5 mt-0.5 text-[#22C55E] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a1 1 0 111.414 1.414L5.414 7H15a2 2 0 110 4H5.414l1.05 1.05a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3zM14.95 15.95a1 1 0 11-1.414-1.414L14.586 13H5a2 2 0 110-4h9.586l-1.05-1.05a1 1 0 111.414-1.414l3 3a1 1 0 010 1.414l-3 3z" clipRule="evenodd" />
                </svg>

                {/* Location Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {location.address}
                  </p>
                  {(location.city || location.state) && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {[location.city, location.state, location.country].filter(Boolean).join(', ')}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No Results Message */}
      {isOpen && value.trim().length >= MIN_SEARCH_LENGTH && suggestions.length === 0 && !loading && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-700
          border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-[1002]
          p-4 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No locations found. Try a different search term.
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-red-50 dark:bg-red-900/20
          border border-red-200 dark:border-red-800 rounded-lg shadow-lg z-[1002]
          p-3">
          <p className="text-xs text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}

export default LocationAutocomplete;

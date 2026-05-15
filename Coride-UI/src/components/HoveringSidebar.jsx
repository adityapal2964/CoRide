import { useState, useEffect } from 'react';
import { apiService } from '../api/api';
import Button from './Button';
import ThemeToggle from './ThemeToggle';
import LocationAutocomplete from './LocationAutocomplete';
import { findMatchedRides } from '../utils/rideMatching';

/**
 * HoveringSidebar Component
 * Floating sidebar that hovers over the map with:
 * - Pickup location with autocomplete and coordinate capture
 * - Drop-off location with autocomplete and coordinate capture
 * - Rider/Driver mode toggle
 * - Advanced ride matching using proximity (2km radius) and route intersection
 * - Uses Turf.js for spatial calculations
 */
function HoveringSidebar({ userId, onSearch, onPostRide, currentLocation, onLocationChange }) {
  const [startPoint, setStartPoint] = useState('');
  const [startPointCoords, setStartPointCoords] = useState(null);
  const [destination, setDestination] = useState('');
  const [destinationCoords, setDestinationCoords] = useState(null);
  const [mode, setMode] = useState('rider'); // 'rider' or 'driver'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /**
   * Handle starting point location selection from autocomplete
   * Captures address and lat/lng coordinates
   */
  const handleStartPointSelect = (location) => {
    setStartPoint(location.address);
    setStartPointCoords({
      lat: location.lat,
      lng: location.lng,
      city: location.city,
      state: location.state,
    });
    if (onLocationChange) {
      onLocationChange({ latitude: location.lat, longitude: location.lng });
    }
  };

  /**
   * Handle destination location selection from autocomplete
   * Captures address and lat/lng coordinates
   */
  const handleDestinationSelect = (location) => {
    setDestination(location.address);
    setDestinationCoords({
      lat: location.lat,
      lng: location.lng,
      city: location.city,
      state: location.state,
    });
  };

  /**
   * Handle search with advanced ride matching using Turf.js
   * Filters by proximity (2km) and route intersection
   */
  const handleSearch = async () => {
    if (!startPoint.trim() || !destination.trim()) {
      setError('Please enter both pickup and drop-off locations');
      return;
    }

    if (!startPointCoords || !destinationCoords) {
      setError('Please select valid locations from the dropdown');
      return;
    }

    setError('');
    setLoading(true);

    try {
      if (mode === 'rider') {
        // For riders, use advanced matching algorithm
        await onSearch({
          startPoint: startPoint,
          startPointCoords,
          destination,
          destinationCoords,
          searchType: 'advanced', // Signals to use Turf.js matching
        });
      } else {
        // For drivers, post a ride
        await onPostRide({
          startPoint,
          startPointCoords,
          destination,
          destinationCoords,
        });
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Clear form fields
   */
  const handleClear = () => {
    setStartPoint('');
    setStartPointCoords(null);
    setDestination('');
    setDestinationCoords(null);
    setError('');
  };

  return (
    <div className="fixed left-4 top-4 z-[1001] w-96 max-w-[calc(100vw-2rem)]">
      {/* Theme Toggle - Top Right of Sidebar */}
      <div className="absolute -top-12 right-0">
        <ThemeToggle />
      </div>

      {/* Main Sidebar Card */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6 transition-colors duration-300">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">CoRide</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Find your perfect match</p>
        </div>

        {/* Rider/Driver Mode Toggle */}
        <div className="mb-6 flex gap-2 bg-gray-100 dark:bg-slate-700 p-1 rounded-lg">
          <button
            onClick={() => setMode('rider')}
            className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all duration-200 ${
              mode === 'rider'
                ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <svg className="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
            </svg>
            Rider
          </button>
          <button
            onClick={() => setMode('driver')}
            className={`flex-1 py-2 px-4 rounded-md font-semibold transition-all duration-200 ${
              mode === 'driver'
                ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <svg className="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
              <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3z" />
            </svg>
            Driver
          </button>
        </div>

        {/* Pickup Location with Autocomplete */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Pickup Location
          </label>
          <LocationAutocomplete
            placeholder="Enter pickup location"
            value={startPoint}
            onChange={setStartPoint}
            onLocationSelect={handleStartPointSelect}
            icon={() => (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            )}
          />
        </div>

        {/* Drop-off Location with Autocomplete */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Drop-off Location
          </label>
          <LocationAutocomplete
            placeholder="Enter drop-off location"
            value={destination}
            onChange={setDestination}
            onLocationSelect={handleDestinationSelect}
            icon={() => (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            )}
          />
        </div>

        {/* Status Check */}
        {startPointCoords && destinationCoords && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <p className="text-xs text-green-700 dark:text-green-400">
              ✓ Both locations selected. Ready to search!
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={handleClear}
            variant="secondary"
            size="md"
            disabled={loading}
            className="flex-1"
          >
            Clear
          </Button>
          <Button
            onClick={handleSearch}
            variant="primary"
            size="md"
            disabled={loading || !startPointCoords || !destinationCoords}
            className="flex-1"
          >
            {loading ? (
              <svg className="w-4 h-4 animate-spin inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            ) : mode === 'rider' ? (
              <>
                <svg className="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                </svg>
                Search Rides
              </>
            ) : (
              <>
                <svg className="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                  <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3z" />
                </svg>
                Post Ride
              </>
            )}
          </Button>
        </div>

        {/* Smart Matching Info */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-xs text-blue-700 dark:text-blue-400">
            💡 <strong>Smart Matching:</strong> We find rides within 2km of your pickup/drop-off or that pass through your route.
          </p>
        </div>
      </div>
    </div>
  );
}

export default HoveringSidebar;

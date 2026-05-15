import { useEffect, useState, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import HoveringSidebar from './HoveringSidebar';
import Button from './Button';
import { apiService } from '../api/api';

// Fix Leaflet default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

/**
 * MapDashboard Component
 * Full-screen Leaflet map with:
 * - Map centered on user's current location
 * - HoveringSidebar for search/post functionality
 * - Display of available rides as markers
 * - Ride bookings management
 */
function MapDashboard({ session, rides, onRefresh, loading }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [selectedRide, setSelectedRide] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('rider');

  // Initialize map on component mount
  useEffect(() => {
    if (!mapRef.current) return;

    // Create map
    mapInstanceRef.current = L.map(mapRef.current).setView([28.5355, 77.391], 13);

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);

    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCurrentLocation({ latitude, longitude });
          mapInstanceRef.current.setView([latitude, longitude], 14);

          // Add user location marker
          L.circleMarker([latitude, longitude], {
            radius: 8,
            fillColor: '#22C55E',
            color: '#16A34A',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8,
          })
            .bindPopup('Your Location')
            .addTo(mapInstanceRef.current);
        },
        (err) => {
          console.error('Geolocation error:', err);
          setError('Could not get your location. Using default location.');
        }
      );
    }

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update ride markers on rides change
  useEffect(() => {
    if (!mapInstanceRef.current || !Array.isArray(rides)) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => mapInstanceRef.current.removeLayer(marker));
    markersRef.current = [];

    // Add new markers for rides
    rides.forEach((ride) => {
      if (ride.startLocation?.coordinates) {
        const [lng, lat] = ride.startLocation.coordinates;
        const marker = L.marker([lat, lng], {
          icon: L.icon({
            iconUrl:
              'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMyMkM1NUUiIHN0cm9rZS13aWR0aD0iMiI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6TTEyIDE4YzMuMzEgMCA2LTIuNjkgNi02cy0yLjY5LTYtNi02LTYgMi42OS02IDYgMi42OSA2IDYgNnoiLz48L3N2Zz4=',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32],
          }),
        });

        const popup = L.popup().setContent(`
          <div class="min-w-48">
            <p class="font-bold text-gray-900">${ride.startPoint} → ${ride.destination}</p>
            <p class="text-sm text-gray-600">Driver: ${ride.driver?.name || 'Unknown'}</p>
            <p class="text-sm text-gray-600">Available Seats: ${ride.availableSeats}</p>
            <p class="text-sm text-gray-600">Time: ${new Date(ride.startTime).toLocaleString()}</p>
          </div>
        `);

        marker.bindPopup(popup);
        marker.on('click', () => setSelectedRide(ride));
        marker.addTo(mapInstanceRef.current);
        markersRef.current.push(marker);
      }
    });
  }, [rides]);

  const handleSearch = async (searchParams) => {
    try {
      setError('');
      // In a real app, this would filter rides by location and direction
      // For now, we'll just trigger a refresh which shows all rides
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Search failed');
    }
  };

  const handlePostRide = async (rideParams) => {
    try {
      setError('');
      // Navigate to ride creation or show modal
      // This would be integrated with the actual ride posting logic
      console.log('Post ride with params:', rideParams);
    } catch (err) {
      setError(err.message || 'Failed to post ride');
    }
  };

  const handleLocationChange = (location) => {
    setCurrentLocation(location);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([location.latitude, location.longitude], 14);
    }
  };

  const handleBookRide = async () => {
    if (!selectedRide) return;

    try {
      setError('');
      await apiService.requestRide({
        passengerId: session.user.id,
        rideId: selectedRide.id,
        seatsRequested: 1,
      });
      setSelectedRide(null);
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Booking failed');
    }
  };

  const handleLogout = () => {
    // This would be handled by the parent component
    localStorage.removeItem('coride_session');
    window.location.reload();
  };

  return (
    <div className="relative w-full h-screen bg-gray-100 dark:bg-slate-900 transition-colors duration-300" style={{ zIndex: 0 }}>
      {/* Map Container */}
      <div
        ref={mapRef}
        className="absolute inset-0 w-full h-full"
        style={{ minHeight: '100vh', position: 'relative', zIndex: 1 }}
      />

      {/* Hovering Sidebar */}
      <HoveringSidebar
        userId={session.user.id}
        onSearch={handleSearch}
        onPostRide={handlePostRide}
        currentLocation={currentLocation}
        onLocationChange={handleLocationChange}
      />

      {/* Top Right Controls */}
      <div className="fixed top-4 right-4 z-[999] flex flex-col gap-3">
        <Button
          onClick={onRefresh}
          variant="secondary"
          size="sm"
          title="Refresh rides"
          disabled={loading}
        >
          {loading ? (
            <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          )}
        </Button>

        <Button
          onClick={handleLogout}
          variant="secondary"
          size="sm"
          title="Logout"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </Button>
      </div>

      {/* Ride Details Modal */}
      {selectedRide && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full p-6 transition-colors duration-300">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Ride Details</h2>

            <div className="space-y-3 mb-6">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">From</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{selectedRide.startPoint}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">To</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{selectedRide.destination}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Driver</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{selectedRide.driver?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Available Seats</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">{selectedRide.availableSeats}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Departure Time</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {new Date(selectedRide.startTime).toLocaleString()}
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                onClick={() => setSelectedRide(null)}
                variant="secondary"
                size="md"
                className="flex-1"
              >
                Close
              </Button>
              <Button
                onClick={handleBookRide}
                variant="primary"
                size="md"
                className="flex-1"
              >
                Book Ride
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Error Toast */}
      {error && !selectedRide && (
        <div className="fixed bottom-4 left-4 z-[998] bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 max-w-sm">
          <p className="text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}

export default MapDashboard;

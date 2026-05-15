import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Ticket, CheckCircle, AlertCircle } from "lucide-react";
import { apiService } from "../api/api";
import LocationSearchInput from "../components/ui/LocationSearchInput";
import RideCard from "../components/ui/RideCard";
import EmptyState from "../components/ui/EmptyState";

function FindRides() {
  const rawSession = localStorage.getItem("coride_session");
  const session = rawSession ? JSON.parse(rawSession) : null;
  const passengerId = session?.user?.id;

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [pickupLat, setPickupLat] = useState("");
  const [pickupLng, setPickupLng] = useState("");
  const [destinationLat, setDestinationLat] = useState("");
  const [destinationLng, setDestinationLng] = useState("");
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const handlePickupSelect = ({ lat, lng, address }) => { setPickup(address); setPickupLat(String(lat)); setPickupLng(String(lng)); };
  const handleDestinationSelect = ({ lat, lng, address }) => { setDestination(address); setDestinationLat(String(lat)); setDestinationLng(String(lng)); };

  const buildSearchParams = () => {
    const p = {};
    if (pickup) p.pickup = pickup;
    if (destination) p.destination = destination;
    if (pickupLat) p.pickupLat = pickupLat;
    if (pickupLng) p.pickupLng = pickupLng;
    if (destinationLat) p.destinationLat = destinationLat;
    if (destinationLng) p.destinationLng = destinationLng;
    return p;
  };

  const fetchRides = async (params) => {
    setLoading(true); setMessage(""); setBookingMessage("");
    try {
      const { data } = await apiService.getRides(params);
      setRides(Array.isArray(data) ? data : []);
    } catch (error) { setRides([]); setMessage(error.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRides(); }, []);

  const handleBookRide = async (ride) => {
    setBookingMessage(""); setBookingSuccess(false);
    if (!passengerId) { setBookingMessage("Please sign in to book a ride."); return; }
    if (ride?.driver?.id && ride.driver.id === passengerId) { setBookingMessage("You cannot book a ride that you published."); return; }
    try {
      await apiService.requestRide({ passengerId, rideId: ride.id, seatsRequested: 1 });
      setBookingMessage("Ride request sent successfully!"); setBookingSuccess(true);
    } catch (error) { setBookingMessage(error.message); }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-semibold text-blue-500">Find Rides</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>Discover available rides</h1>
      </motion.div>

      {/* Search bar */}
      <motion.section className="card p-5" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
          <LocationSearchInput placeholder="Pickup" value={pickup} onChange={setPickup} onLocationSelect={handlePickupSelect} />
          <LocationSearchInput placeholder="Destination" value={destination} onChange={setDestination} onLocationSelect={handleDestinationSelect} />
          <input type="text" placeholder="Date" className="input" />
          <input type="text" placeholder="Passengers" className="input" />
          <motion.button type="button" onClick={() => fetchRides(buildSearchParams())} className="btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Search className="w-4 h-4" /> Search
          </motion.button>
        </div>
      </motion.section>

      {/* Messages */}
      <AnimatePresence>
        {bookingMessage && (
          <motion.div
            key="booking-msg"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${bookingSuccess ? "border-green-200 dark:border-green-900/30 bg-green-50 dark:bg-green-900/10 text-green-700 dark:text-green-400" : "border-amber-200 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-900/10 text-amber-700 dark:text-amber-400"}`}
          >
            {bookingSuccess ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {bookingMessage}
          </motion.div>
        )}
        {message && (
          <motion.div key="error-msg" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <section className="space-y-3">
        {loading && (
          <div className="flex items-center gap-2 text-sm py-8 justify-center" style={{ color: "var(--text-muted)" }}>
            <motion.span className="w-5 h-5 border-2 rounded-full" style={{ borderColor: "var(--border)", borderTopColor: "var(--secondary)" }} animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
            Finding rides...
          </div>
        )}
        {!loading && rides.length === 0 && <EmptyState title="No rides found" message="Try adjusting your search filters." icon={Ticket} />}
        {rides.map((ride, i) => (
          <RideCard key={ride.id} ride={ride} index={i} actionLabel="Book" onAction={handleBookRide} />
        ))}
      </section>
    </div>
  );
}

export default FindRides;

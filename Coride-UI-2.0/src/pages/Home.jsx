import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ShieldCheck, Clock, Wallet, CreditCard, X, ArrowRight } from "lucide-react";
import { apiService } from "../api/api";
import LocationSearchInput from "../components/ui/LocationSearchInput";
import RideCard, { formatDateTime, getPriceLabel } from "../components/ui/RideCard";
import EmptyState from "../components/ui/EmptyState";

const features = [
  { title: "Verified Drivers", description: "Travel confidently with trusted community drivers.", icon: ShieldCheck, color: "from-blue-500 to-blue-600" },
  { title: "Flexible Scheduling", description: "Pick rides that work with your timeline.", icon: Clock, color: "from-purple-500 to-purple-600" },
  { title: "Affordable Prices", description: "Split costs and save on every trip.", icon: Wallet, color: "from-green-500 to-emerald-600" },
  { title: "Safe Payments", description: "Secure transactions and transparent pricing.", icon: CreditCard, color: "from-cyan-500 to-cyan-600" },
];

function Home() {
  const [rides, setRides] = useState([]);
  const [message, setMessage] = useState("");
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [pickupLat, setPickupLat] = useState("");
  const [pickupLng, setPickupLng] = useState("");
  const [destinationLat, setDestinationLat] = useState("");
  const [destinationLng, setDestinationLng] = useState("");
  const [selectedRide, setSelectedRide] = useState(null);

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

  const loadRides = async (params) => {
    setMessage("");
    try {
      const { data } = await apiService.getRides(params);
      setRides(Array.isArray(data) ? data.slice(0, 5) : []);
    } catch (error) { setMessage(error.message); }
  };

  useEffect(() => { loadRides(); }, []);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.section
        className="relative overflow-hidden rounded-3xl p-8 md:p-12"
        style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(139,92,246,0.06) 50%, rgba(34,197,94,0.06) 100%)", border: "1px solid var(--border)" }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full blur-3xl opacity-20 bg-blue-500" />
        <div className="relative z-10 max-w-2xl">
          <motion.p className="text-sm font-semibold text-blue-500" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>Ride together</motion.p>
          <motion.h1 className="mt-3 text-4xl md:text-5xl font-bold tracking-tight leading-tight" style={{ color: "var(--text-primary)" }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            Your Next Ride Is<br />a Click Away
          </motion.h1>
          <motion.p className="mt-4 text-base max-w-md" style={{ color: "var(--text-secondary)" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            Search, book, and share rides instantly with people heading your way.
          </motion.p>
        </div>

        <motion.div className="relative z-10 mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <LocationSearchInput placeholder="Pickup" value={pickup} onChange={setPickup} onLocationSelect={({ lat, lng, address }) => { setPickup(address); setPickupLat(String(lat)); setPickupLng(String(lng)); }} />
          <LocationSearchInput placeholder="Where to" value={destination} onChange={setDestination} onLocationSelect={({ lat, lng, address }) => { setDestination(address); setDestinationLat(String(lat)); setDestinationLng(String(lng)); }} />
          <input type="text" placeholder="Date" className="input" />
          <motion.button type="button" onClick={() => loadRides(buildSearchParams())} className="btn-primary" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Search className="w-4 h-4" /> Search
          </motion.button>
        </motion.div>
      </motion.section>

      {/* Features */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            className="card p-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i, duration: 0.4 }}
            whileHover={{ y: -3 }}
          >
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center shadow-sm`}>
              <f.icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="mt-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{f.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{f.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Available Rides */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="heading-sm">Available Rides</h2>
          <button className="text-sm font-semibold text-blue-500 hover:text-blue-600 transition-colors">View all</button>
        </div>
        <div className="space-y-3">
          {message && <div className="rounded-xl p-3 text-sm" style={{ background: "var(--surface-raised)", color: "var(--text-secondary)" }}>{message}</div>}
          {!message && rides.length === 0 && <EmptyState title="No rides available" message="Check back soon for new rides." />}
          {rides.map((ride, i) => (
            <RideCard key={ride.id} ride={ride} index={i} actionLabel="Details" onAction={setSelectedRide} />
          ))}
        </div>
      </section>

      {/* Ride Detail Modal */}
      <AnimatePresence>
        {selectedRide && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedRide(null)}>
            <motion.div
              className="w-full max-w-lg rounded-2xl p-6 shadow-2xl border"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-blue-500">Ride Details</p>
                  <h3 className="mt-1 text-xl font-bold" style={{ color: "var(--text-primary)" }}>{selectedRide.startPoint} → {selectedRide.destination}</h3>
                </div>
                <motion.button type="button" onClick={() => setSelectedRide(null)} className="btn-ghost p-2 rounded-full" whileTap={{ scale: 0.9 }}><X className="w-5 h-5" /></motion.button>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-4">
                {[
                  { label: "Driver", value: selectedRide?.driver?.name || "Driver" },
                  { label: "Departure", value: formatDateTime(selectedRide.startTime) },
                  { label: "Available Seats", value: selectedRide.availableSeats },
                  { label: "Vehicle", value: selectedRide.vehicle || "Not specified" },
                  { label: "Price", value: getPriceLabel(selectedRide) },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{item.label}</p>
                    <p className="mt-0.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{item.value}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Home;

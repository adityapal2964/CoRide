import { useEffect, useState } from "react";
import LocationSearchInput from "./LocationSearchInput";
import { apiService } from "../api/api";

const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const getPriceLabel = (ride) => {
  const rawValue = ride?.price ?? ride?.fare ?? ride?.cost;
  if (rawValue === null || rawValue === undefined || rawValue === "") {
    return "₹—";
  }
  const numericValue = Number(rawValue);
  if (!Number.isFinite(numericValue)) {
    return "₹—";
  }
  return `₹${numericValue}`;
};

function FindRidesView() {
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

  const handlePickupSelect = ({ lat, lng, address }) => {
    setPickup(address);
    setPickupLat(String(lat));
    setPickupLng(String(lng));
  };

  const handleDestinationSelect = ({ lat, lng, address }) => {
    setDestination(address);
    setDestinationLat(String(lat));
    setDestinationLng(String(lng));
  };

  const buildSearchParams = () => {
    const params = {};
    if (pickup) params.pickup = pickup;
    if (destination) params.destination = destination;
    if (pickupLat) params.pickupLat = pickupLat;
    if (pickupLng) params.pickupLng = pickupLng;
    if (destinationLat) params.destinationLat = destinationLat;
    if (destinationLng) params.destinationLng = destinationLng;
    return params;
  };

  const fetchRides = async (params) => {
    setLoading(true);
    setMessage("");
    setBookingMessage("");
    try {
      const response = await apiService.getRides(params);
      setRides(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      setRides([]);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRides();
  }, []);

  const handleBookRide = async (ride) => {
    setBookingMessage("");
    if (!passengerId) {
      setBookingMessage("Please sign in to book a ride.");
      return;
    }

    if (ride?.driver?.id && ride.driver.id === passengerId) {
      setBookingMessage("You cannot book a ride that you published.");
      return;
    }

    try {
      await apiService.requestRide({
        passengerId,
        rideId: ride.id,
        seatsRequested: 1,
      });
      setBookingMessage("Ride request sent successfully.");
    } catch (error) {
      setBookingMessage(error.message);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-gray-100 bg-white px-6 py-5 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <LocationSearchInput
            placeholder="Pickup"
            value={pickup}
            onChange={setPickup}
            onLocationSelect={handlePickupSelect}
          />
          <LocationSearchInput
            placeholder="Destination"
            value={destination}
            onChange={setDestination}
            onLocationSelect={handleDestinationSelect}
          />
          <input
            type="text"
            placeholder="Date"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="text"
            placeholder="Passengers"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={() => fetchRides(buildSearchParams())}
            className="w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-600 transition"
          >
            Search
          </button>
        </div>
      </section>

      <section className="space-y-6">
        {message && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-4 text-sm text-gray-600">
            {message}
          </div>
        )}
        {bookingMessage && (
          <div className="rounded-2xl border border-gray-100 bg-white px-6 py-4 text-sm text-gray-600">
            {bookingMessage}
          </div>
        )}
        {!loading && rides.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-6 text-center text-sm text-gray-500">
            No rides match your search
          </div>
        )}
        {rides.map((ride) => (
          <div
            key={ride.id}
            className="rounded-2xl border border-gray-100 bg-white px-6 py-6 shadow-sm"
          >
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-lg font-semibold">
                  {(ride?.driver?.name || "R").charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{ride?.driver?.name || "Driver"}</p>
                </div>
              </div>

              <div className="flex-1">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className="h-2.5 w-2.5 rounded-full bg-indigo-500"></div>
                    <div className="h-10 w-px bg-gray-200"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-gray-400"></div>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs text-gray-500">Pickup</p>
                      <p className="text-sm font-semibold text-gray-900">{ride.startPoint}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Destination</p>
                      <p className="text-sm font-semibold text-gray-900">{ride.destination}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <p className="text-sm font-semibold text-gray-900">{formatDateTime(ride.startTime)}</p>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {ride.availableSeats} seats
                </span>
              </div>

              <div className="flex items-center gap-4">
                <p className="text-lg font-semibold text-gray-900">{getPriceLabel(ride)}</p>
                <button
                  type="button"
                  onClick={() => handleBookRide(ride)}
                  className="rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-600 transition"
                >
                  Book
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export default FindRidesView;

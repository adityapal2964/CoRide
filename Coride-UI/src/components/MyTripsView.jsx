import { useEffect, useState } from "react";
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

const getSeatLabel = (value) => {
  if (value === null || value === undefined) return "0 seats";
  return `${value} seats`;
};

function MyTripsView() {
  const [activeTab, setActiveTab] = useState("Booked");
  const [bookedTrips, setBookedTrips] = useState([]);
  const [offeredTrips, setOfferedTrips] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const raw = localStorage.getItem("coride_session");
    const session = raw ? JSON.parse(raw) : null;
    const userId = session?.user?.id;
    if (!userId) {
      setMessage("Please sign in to view your trips.");
      return;
    }

    const loadActivity = async () => {
      setLoading(true);
      setMessage("");
      try {
        const { data } = await apiService.getUserActivity(userId);
        setBookedTrips(Array.isArray(data?.requestedBookings) ? data.requestedBookings : []);
        setOfferedTrips(Array.isArray(data?.hostedRides) ? data.hostedRides : []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadActivity();
  }, []);

  const trips = activeTab === "Booked" ? bookedTrips : offeredTrips;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-indigo-500">My Trips</p>
        <h1 className="mt-2 text-3xl font-semibold text-gray-900">Your ride history</h1>
      </div>

      <div className="flex items-center gap-3">
        {["Booked", "Offered"].map((tab) => {
          const isActive = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                isActive
                  ? "bg-indigo-500 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-indigo-200"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {message && (
        <div className="rounded-2xl border border-gray-100 bg-white px-6 py-4 text-sm text-gray-600">
          {message}
        </div>
      )}

      {loading && <div className="text-sm text-gray-500">Loading trips...</div>}

      {!loading && trips.length === 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white px-8 py-12 shadow-sm text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 7h18" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M5 7l1 12h12l1-12" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M9 7V5a3 3 0 016 0v2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="mt-4 text-lg font-semibold text-gray-900">No trips yet</h2>
          <p className="mt-2 text-sm text-gray-500">Trips you {activeTab === "Booked" ? "book" : "offer"} will appear here.</p>
        </div>
      )}

      <section className="space-y-6">
        {trips.map((trip) => {
          const ride = trip?.ride || trip;
          const seatCount = activeTab === "Booked" ? trip?.seatsRequested : ride?.availableSeats;
          const statusLabel = activeTab === "Booked" ? trip?.status : "Published";
          return (
            <div
              key={trip.id}
              className="rounded-2xl border border-gray-100 bg-white px-6 py-6 shadow-sm"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-lg font-semibold">
                    {(ride?.driver?.name || "R").charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{ride?.driver?.name || "Driver"}</p>
                    <p className="text-xs text-gray-500">{statusLabel}</p>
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
                        <p className="text-sm font-semibold text-gray-900">{ride?.startPoint}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Destination</p>
                        <p className="text-sm font-semibold text-gray-900">{ride?.destination}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <p className="text-sm font-semibold text-gray-900">{formatDateTime(ride?.startTime)}</p>
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                    {getSeatLabel(seatCount)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

export default MyTripsView;

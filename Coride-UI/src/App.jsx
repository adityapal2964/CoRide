import { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import FindRidesView from "./components/FindRidesView";
import HomeView from "./components/HomeView";
import MyTripsView from "./components/MyTripsView";
import OfferRideView from "./components/OfferRideView";
import ProfileView from "./components/ProfileView";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import { useTheme } from "./hooks/useTheme";
import { apiService } from "./api/api";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

function App() {
  const { mounted } = useTheme(); // Ensure theme is mounted before rendering
  const navigate = useNavigate();
  const location = useLocation();
  const [session, setSession] = useState(() => {
    const raw = localStorage.getItem("coride_session");
    return raw ? JSON.parse(raw) : null;
  });
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [pendingRequests, setPendingRequests] = useState([]);
  const [pendingMessage, setPendingMessage] = useState("");

  const pathToLabel = {
    "/home": "Home",
    "/find-rides": "Find Rides",
    "/offer-ride": "Offer a Ride",
    "/my-trips": "My Trips",
    "/profile": "Profile",
  };

  const labelToPath = {
    Home: "/home",
    "Find Rides": "/find-rides",
    "Offer a Ride": "/offer-ride",
    "My Trips": "/my-trips",
    Profile: "/profile",
  };

  const loadRides = async () => {
    try {
      const { data } = await apiService.getRides();
      setRides(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const refreshAll = async () => {
    if (!session) return;
    setLoading(true);
    setMessage("");
    try {
      await loadRides();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingRequests = async () => {
    if (!session?.user?.id) {
      setPendingRequests([]);
      return;
    }
    setPendingMessage("");
    try {
      const { data } = await apiService.getUserActivity(session.user.id);
      const hostedRides = Array.isArray(data?.hostedRides) ? data.hostedRides : [];
      if (hostedRides.length === 0) {
        setPendingRequests([]);
        return;
      }

      const pendingResults = await Promise.all(
        hostedRides.map(async (ride) => {
          try {
            const response = await apiService.getBookingsByRide(ride.id);
            const bookings = Array.isArray(response.data) ? response.data : [];
            return bookings
              .filter((booking) => booking.status === "PENDING")
              .map((booking) => ({ booking, ride }));
          } catch (error) {
            return [];
          }
        })
      );

      setPendingRequests(pendingResults.flat());
    } catch (error) {
      setPendingMessage(error.message);
    }
  };

  const handlePendingAction = async (bookingId, action) => {
    if (!session?.user?.id) return;
    setPendingMessage("");
    try {
      if (action === "accept") {
        await apiService.acceptBooking({ bookingId, driverId: session.user.id });
      } else {
        await apiService.rejectBooking({ bookingId, driverId: session.user.id });
      }
      setPendingRequests((prev) => prev.filter((item) => item.booking.id !== bookingId));
    } catch (error) {
      setPendingMessage(error.message);
    }
  };

  useEffect(() => {
    if (session) {
      localStorage.setItem("coride_session", JSON.stringify(session));
      refreshAll();
    } else {
      localStorage.removeItem("coride_session");
    }
  }, [session]);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetchPendingRequests();
    const interval = setInterval(fetchPendingRequests, 30000);
    return () => clearInterval(interval);
  }, [session?.user?.id]);

  // Prevent flash of unstyled content during theme initialization
  if (!mounted) {
    return null;
  }

  const handleSignOut = () => {
    localStorage.removeItem("coride_session");
    localStorage.removeItem("coride_token");
    setSession(null);
    navigate("/login", { replace: true });
  };

  const activeView = pathToLabel[location.pathname] || "Home";

  const AppShell = () => (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar
        activeItem={activeView}
        onNavigate={(item) => navigate(labelToPath[item] || "/home")}
        onSignOut={handleSignOut}
      />
      <main className="flex-1 ml-64">
        <div className="px-8 py-10 space-y-6">
          {message && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {message}
            </div>
          )}
          {pendingMessage && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700">
              {pendingMessage}
            </div>
          )}
          {loading && (
            <div className="text-sm text-gray-500">Loading...</div>
          )}
          <Outlet />
        </div>
      </main>
      {pendingRequests.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[90vw] rounded-2xl border border-gray-200 bg-white px-6 py-5 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Passenger {pendingRequests[0].booking?.passenger?.name || "Passenger"} wants to join your ride to {pendingRequests[0].ride?.destination}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {pendingRequests[0].ride?.startPoint} → {pendingRequests[0].ride?.destination}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => handlePendingAction(pendingRequests[0].booking.id, "accept")}
              className="flex-1 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-600"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => handlePendingAction(pendingRequests[0].booking.id, "decline")}
              className="flex-1 rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-500 hover:bg-red-50"
            >
              Decline
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (!mounted) {
    return null;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<Login onAuth={setSession} />} />
      <Route path="/signup" element={<Signup onAuth={setSession} />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/home" element={<HomeView />} />
          <Route path="/find-rides" element={<FindRidesView />} />
          <Route
            path="/offer-ride"
            element={<OfferRideView driverId={session?.user?.id} onCreated={refreshAll} />}
          />
          <Route path="/my-trips" element={<MyTripsView />} />
          <Route
            path="/profile"
            element={<ProfileView session={session} onSignOut={handleSignOut} />}
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default App;

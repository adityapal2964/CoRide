import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "./hooks/useTheme";
import { apiService } from "./api/api";
import AppShell from "./components/layout/AppShell";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import FindRides from "./pages/FindRides";
import OfferRide from "./pages/OfferRide";
import MyTrips from "./pages/MyTrips";
import Profile from "./pages/Profile";

function App() {
  const { mounted } = useTheme();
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

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<Login onAuth={setSession} />} />
      <Route path="/signup" element={<Signup onAuth={setSession} />} />
      <Route element={<ProtectedRoute />}>
        <Route
          element={
            <AppShell
              activeView={activeView}
              onNavigate={(item) => navigate(labelToPath[item] || "/home")}
              onSignOut={handleSignOut}
              message={message}
              pendingMessage={pendingMessage}
              loading={loading}
              pendingRequests={pendingRequests}
              onPendingAction={handlePendingAction}
            />
          }
        >
          <Route path="/home" element={<Home />} />
          <Route path="/find-rides" element={<FindRides />} />
          <Route
            path="/offer-ride"
            element={<OfferRide driverId={session?.user?.id} onCreated={refreshAll} />}
          />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route
            path="/profile"
            element={<Profile session={session} onSignOut={handleSignOut} />}
          />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default App;

import { useEffect, useState } from "react";
import { apiService } from "../api/api";

function ProfileView({ session, onSignOut }) {
  const user = session?.user || {};
  const [stats, setStats] = useState({ booked: 0, offered: 0, rating: "—" });
  const [form, setForm] = useState({ phoneNumber: "", bio: "" });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [pendingMessage, setPendingMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const formatDateTime = (value) => {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  useEffect(() => {
    setForm({
      phoneNumber: user.phoneNumber || "",
      bio: user.bio || "",
    });
    setStats((prev) => ({
      ...prev,
      rating: user.rating ?? prev.rating,
    }));
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const loadStats = async () => {
      setLoading(true);
      setMessage("");
      try {
        const { data } = await apiService.getUserActivity(user.id);
        const booked = Array.isArray(data?.requestedBookings) ? data.requestedBookings.length : 0;
        const offered = Array.isArray(data?.hostedRides) ? data.hostedRides.length : 0;
        setStats((prev) => ({ ...prev, booked, offered }));
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    const loadPending = async () => {
      setPendingMessage("");
      try {
        const { data } = await apiService.getPassengerBookings(user.id);
        const bookings = Array.isArray(data) ? data : [];
        setPendingRequests(bookings.filter((booking) => booking.status === "PENDING"));
      } catch (error) {
        setPendingRequests([]);
        setPendingMessage(error.message);
      }
    };
    loadPending();
  }, [user?.id]);

  const handleChange = (key) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!user?.id) return;
    setLoading(true);
    setMessage("");
    try {
      await apiService.updateUser(user.id, {
        ...user,
        phoneNumber: form.phoneNumber,
        bio: form.bio,
      });
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-indigo-500">Profile</p>
        <h1 className="mt-2 text-3xl font-semibold text-gray-900">Account settings</h1>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-2xl font-semibold">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-900">{user.name || "User"}</p>
              <p className="text-sm text-gray-500">{user.email || "user@coride.com"}</p>
            </div>
          </div>
          <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1 text-xs font-semibold text-indigo-600">
            {session?.role || "Passenger"}
          </span>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Rides Booked", value: stats.booked },
          { label: "Rides Offered", value: stats.offered },
          { label: "Rating", value: stats.rating },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white px-6 py-6 shadow-sm"
          >
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </section>

      {(pendingRequests.length > 0 || pendingMessage) && (
        <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Pending Requests</h2>
          </div>
          {pendingMessage && (
            <div className="mt-4 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
              {pendingMessage}
            </div>
          )}
          <div className="mt-4 space-y-4">
            {pendingRequests.map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {booking.ride?.startPoint} → {booking.ride?.destination}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(booking.ride?.startTime)} · {booking.ride?.driver?.name || "Driver"}
                    </p>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">
                    Pending Approval
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {pendingRequests.length === 0 && !pendingMessage && (
        <p className="text-sm text-gray-500">No pending requests</p>
      )}

      <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700">Phone Number</label>
            <input
              type="text"
              placeholder="+91 98765 43210"
              value={form.phoneNumber}
              onChange={handleChange("phoneNumber")}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700">Bio</label>
            <input
              type="text"
              placeholder="Tell riders about yourself"
              value={form.bio}
              onChange={handleChange("bio")}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
        {message && (
          <div className="rounded-xl border border-gray-200 bg-white px-6 py-4 text-sm text-gray-600">
            {message}
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-600 transition disabled:opacity-70"
          >
            Save Changes
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-xl border border-red-300 px-6 py-3 text-sm font-semibold text-red-500 hover:bg-red-50 transition"
          >
            Sign Out
          </button>
        </div>
      </section>
    </div>
  );
}

export default ProfileView;

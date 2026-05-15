const features = [
  {
    title: "Verified Drivers",
    description: "Travel confidently with trusted community drivers.",
  },
  {
    title: "Flexible Scheduling",
    description: "Pick rides that work with your timeline.",
  },
  {
    title: "Affordable Prices",
    description: "Split costs and save on every trip.",
  },
  {
    title: "Safe Payments",
    description: "Secure transactions and transparent pricing.",
  },
];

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

function HomeView() {
  const [rides, setRides] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadRides = async () => {
      setMessage("");
      try {
        const { data } = await apiService.getRides();
        setRides(Array.isArray(data) ? data.slice(0, 5) : []);
      } catch (error) {
        setMessage(error.message);
      }
    };
    loadRides();
  }, []);
  return (
    <div className="space-y-10">
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm px-10 py-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-indigo-500">Ride together</p>
          <h1 className="mt-2 text-4xl font-semibold text-gray-900">
            Your Next Ride Is a Click Away
          </h1>
          <p className="mt-4 text-gray-600 text-base">
            Search, book, and share rides instantly with people heading your way.
          </p>
        </div>
        <div className="mt-8 grid gap-4 max-w-md">
          <input
            type="text"
            placeholder="Pickup"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="text"
            placeholder="Where to"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="text"
            placeholder="Date"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <button className="w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-600 transition">
            Search
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-2xl border border-gray-100 bg-white px-6 py-6 shadow-sm"
          >
            <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center text-lg font-semibold">
              {feature.title.charAt(0)}
            </div>
            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {feature.title}
            </h3>
            <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Available Rides</h2>
          <button className="text-sm font-semibold text-indigo-500">View all</button>
        </div>
        <div className="mt-6 space-y-4">
          {message && (
            <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600">
              {message}
            </div>
          )}
          {!message && rides.length === 0 && (
            <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-500">
              No rides available yet
            </div>
          )}
          {rides.map((ride) => (
            <div
              key={ride.id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between rounded-xl border border-gray-100 bg-gray-50 px-4 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {ride.startPoint} → {ride.destination}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDateTime(ride.startTime)} · {ride?.driver?.name || "Driver"}
                </p>
              </div>
              <div className="mt-3 sm:mt-0 flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-900">{getPriceLabel(ride)}</span>
                <button className="rounded-lg border border-indigo-500 px-4 py-2 text-sm font-semibold text-indigo-500 hover:bg-indigo-50">
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default HomeView;

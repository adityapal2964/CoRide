import { useState } from "react";
import { apiService } from "../api/api";
import LocationSearchInput from "./LocationSearchInput";

const initialForm = {
  startPoint: "",
  destination: "",
  startLatitude: "",
  startLongitude: "",
  endLatitude: "",
  endLongitude: "",
  startTime: "",
  availableSeats: "1",
  price: "",
  vehicle: "",
};

const toBackendLocation = (latitude, longitude) => {
  const lat = Number(latitude);
  const lng = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  return { x: lng, y: lat };
};

const toLocalDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  const pad = (num) => String(num).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

function OfferRideView({ driverId, onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const update = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handleStartChange = (value) => {
    setForm((prev) => ({ ...prev, startPoint: value }));
  };

  const handleDestinationChange = (value) => {
    setForm((prev) => ({ ...prev, destination: value }));
  };

  const handleStartSelect = ({ lat, lng, address }) => {
    setForm((prev) => ({
      ...prev,
      startPoint: address,
      startLatitude: String(lat),
      startLongitude: String(lng),
    }));
  };

  const handleDestinationSelect = ({ lat, lng, address }) => {
    setForm((prev) => ({
      ...prev,
      destination: address,
      endLatitude: String(lat),
      endLongitude: String(lng),
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");

    const required = [
      form.startPoint,
      form.destination,
      form.startLatitude,
      form.startLongitude,
      form.endLatitude,
      form.endLongitude,
      form.startTime,
      form.availableSeats,
    ];

    if (required.some((value) => value === "")) {
      setMessage("Please complete all required fields.");
      return;
    }

    const startLocation = toBackendLocation(form.startLatitude, form.startLongitude);
    const endLocation = toBackendLocation(form.endLatitude, form.endLongitude);

    if (!startLocation || !endLocation) {
      setMessage("Please provide valid coordinates for pickup and destination.");
      return;
    }

    const payload = {
      driver: { id: driverId },
      startPoint: form.startPoint,
      destination: form.destination,
      startLocation,
      endLocation,
      startTime: toLocalDateTime(form.startTime),
      availableSeats: Number(form.availableSeats),
    };

    setLoading(true);
    try {
      await apiService.createRide(payload);
      setMessage("Ride published successfully!");
      setForm(initialForm);
      if (onCreated) {
        await onCreated();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-indigo-500">Offer a Ride</p>
          <h1 className="mt-2 text-3xl font-semibold text-gray-900">Share your route</h1>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Route</h2>
          <span className="text-xs font-semibold text-gray-400">Required</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LocationSearchInput
            placeholder="Pickup location"
            value={form.startPoint}
            onChange={handleStartChange}
            onLocationSelect={handleStartSelect}
          />
          <LocationSearchInput
            placeholder="Destination"
            value={form.destination}
            onChange={handleDestinationChange}
            onLocationSelect={handleDestinationSelect}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Schedule</h2>
          <span className="text-xs font-semibold text-gray-400">Required</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="datetime-local"
            value={form.startTime}
            onChange={update("startTime")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="number"
            min="1"
            max="10"
            placeholder="Available seats"
            value={form.availableSeats}
            onChange={update("availableSeats")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white px-8 py-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Details</h2>
          <span className="text-xs font-semibold text-gray-400">Optional</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Vehicle (e.g. Hyundai Creta)"
            value={form.vehicle}
            onChange={update("vehicle")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          <input
            type="number"
            step="any"
            placeholder="Price"
            value={form.price}
            onChange={update("price")}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </section>

      {message && (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-4 text-sm text-gray-600">
          {message}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-2xl bg-indigo-500 px-6 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 disabled:opacity-70"
      >
        {loading ? "Publishing..." : "Publish Ride"}
      </button>
    </form>
  );
}

export default OfferRideView;

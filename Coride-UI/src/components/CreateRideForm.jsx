import { useState } from "react";
import { apiService } from "../api/api";
import MapPicker from "./MapPicker";
import LocationSearchInput from "./LocationSearchInput";
import Button from "./Button";
import Input from "./Input";
import Card from "./Card";

const initialForm = {
  startPoint: "",
  destination: "",
  startLatitude: "",
  startLongitude: "",
  endLatitude: "",
  endLongitude: "",
  startTime: "",
  availableSeats: 1,
};

function CreateRideForm({ driver, onCreated }) {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const toBackendLocation = (latitude, longitude) => {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    return {
      x: lng,
      y: lat,
    };
  };

  const useCurrentLocation = () => {
    setMessage("");
    if (!navigator.geolocation) {
      setMessage("Geolocation is not supported in this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        update("startLatitude", String(position.coords.latitude.toFixed(6)));
        update("startLongitude", String(position.coords.longitude.toFixed(6)));
      },
      () => setMessage("Unable to fetch current location. Please enter coordinates manually.")
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");

    const requiredValues = [
      form.startPoint,
      form.destination,
      form.startLatitude,
      form.startLongitude,
      form.endLatitude,
      form.endLongitude,
      form.startTime,
    ];

    if (requiredValues.some((v) => v === "")) {
      setMessage("Please complete all ride and coordinate fields.");
      return;
    }

    const startLocation = toBackendLocation(form.startLatitude, form.startLongitude);
    const endLocation = toBackendLocation(form.endLatitude, form.endLongitude);

    if (!startLocation || !endLocation) {
      setMessage("Invalid coordinates. Please select valid pickup and destination points.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        driver: { id: driver.id },
        startPoint: form.startPoint,
        destination: form.destination,
        startLocation,
        endLocation,
        startTime: new Date(form.startTime).toISOString().slice(0, 19),
        availableSeats: Number(form.availableSeats),
      };

      await apiService.createRide(payload);
      setMessage("Ride posted successfully!");
      setForm(initialForm);
      setIsOpen(false);
      await onCreated();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Open Button */}
      <div className="mb-8">
        <Button
          variant="primary"
          size="lg"
          onClick={() => setIsOpen(true)}
          icon={() => (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
            </svg>
          )}
        >
          Create a New Ride
        </Button>
      </div>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Create a New Ride</h2>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setMessage("");
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={submit} className="p-6 space-y-6">
              {/* Location Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-[#22C55E]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a1 1 0 111.414 1.414L5.414 7H15a2 2 0 110 4H5.414l1.05 1.05a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3zM14.95 15.95a1 1 0 11-1.414-1.414L14.586 13H5a2 2 0 110-4h9.586l-1.05-1.05a1 1 0 111.414-1.414l3 3a1 1 0 010 1.414l-3 3z" clipRule="evenodd" />
                  </svg>
                  Route & Location
                </h3>
                <div className="space-y-4">
                  <LocationSearchInput
                    label="Starting Point"
                    placeholder="Search pickup location"
                    value={form.startPoint}
                    onLocationSelect={({ lat, lng, address }) => {
                      update("startPoint", address);
                      if (typeof lat === "number" && typeof lng === "number") {
                        update("startLatitude", String(lat.toFixed(6)));
                        update("startLongitude", String(lng.toFixed(6)));
                      }
                    }}
                  />

                  <LocationSearchInput
                    label="Destination"
                    placeholder="Search destination location"
                    value={form.destination}
                    onLocationSelect={({ lat, lng, address }) => {
                      update("destination", address);
                      if (typeof lat === "number" && typeof lng === "number") {
                        update("endLatitude", String(lat.toFixed(6)));
                        update("endLongitude", String(lng.toFixed(6)));
                      }
                    }}
                  />

                  <MapPicker
                    initialPickup={
                      form.startLatitude && form.startLongitude
                        ? {
                            lat: Number(form.startLatitude),
                            lng: Number(form.startLongitude),
                          }
                        : null
                    }
                    initialDropoff={
                      form.endLatitude && form.endLongitude
                        ? {
                            lat: Number(form.endLatitude),
                            lng: Number(form.endLongitude),
                          }
                        : null
                    }
                    initialPickupAddress={form.startPoint}
                    initialDropoffAddress={form.destination}
                    onPickupChange={({ location, address }) => {
                      update("startLatitude", String(location.lat.toFixed(6)));
                      update("startLongitude", String(location.lng.toFixed(6)));
                      if (address) update("startPoint", address);
                    }}
                    onDropoffChange={({ location, address }) => {
                      update("endLatitude", String(location.lat.toFixed(6)));
                      update("endLongitude", String(location.lng.toFixed(6)));
                      if (address) update("destination", address);
                    }}
                  />

                  <Button
                    variant="secondary"
                    size="md"
                    type="button"
                    onClick={useCurrentLocation}
                    className="w-full"
                  >
                    Use Current Location
                  </Button>

                  {/* Coordinates Display */}
                  <Card className="p-4 bg-gray-50">
                    <p className="text-sm font-semibold text-gray-900 mb-2">Coordinates</p>
                    <div className="grid grid-cols-2 gap-3">
                      <Input
                        label="Start Lat"
                        type="number"
                        step="any"
                        placeholder="Latitude"
                        value={form.startLatitude}
                        onChange={(e) => update("startLatitude", e.target.value)}
                      />
                      <Input
                        label="Start Lng"
                        type="number"
                        step="any"
                        placeholder="Longitude"
                        value={form.startLongitude}
                        onChange={(e) => update("startLongitude", e.target.value)}
                      />
                      <Input
                        label="End Lat"
                        type="number"
                        step="any"
                        placeholder="Latitude"
                        value={form.endLatitude}
                        onChange={(e) => update("endLatitude", e.target.value)}
                      />
                      <Input
                        label="End Lng"
                        type="number"
                        step="any"
                        placeholder="Longitude"
                        value={form.endLongitude}
                        onChange={(e) => update("endLongitude", e.target.value)}
                      />
                    </div>
                  </Card>
                </div>
              </div>

              {/* Time & Seats Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-[#22C55E]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                  </svg>
                  Ride Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Departure Time"
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(e) => update("startTime", e.target.value)}
                    required
                  />
                  <Input
                    label="Available Seats"
                    type="number"
                    min="1"
                    max="10"
                    placeholder="Number of seats"
                    value={form.availableSeats}
                    onChange={(e) => update("availableSeats", e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Error/Success Message */}
              {message && (
                <div
                  className={`p-4 rounded-lg border ${
                    message.includes("success")
                      ? "bg-green-50 border-green-200 text-green-700"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                  <p className="text-sm font-medium">{message}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <Button
                  variant="secondary"
                  size="md"
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setMessage("");
                  }}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={loading}
                  loading={loading}
                  className="flex-1"
                >
                  Post Ride
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default CreateRideForm;

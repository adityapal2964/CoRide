import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("coride_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message ||
      "Unexpected API error";

    return Promise.reject(new Error(message));
  }
);

export const toPoint = (latitude, longitude) => ({
  type: "Point",
  coordinates: [Number(longitude), Number(latitude)],
});

export const toBackendPoint = (latitude, longitude) => {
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

export const apiService = {
  signUp: (payload) => api.post("/users", payload),
  getUsers: () => api.get("/users"),
  updateUser: (userId, payload) => api.put(`/users/${userId}`, payload),
  getRides: (params) => api.get("/rides", { params }),
  createRide: (payload) => api.post("/rides", payload),
  requestRide: ({ passengerId, rideId, seatsRequested }) =>
    api.post("/bookings/request", { passengerId, rideId, seatsRequested }),
  acceptBooking: ({ bookingId, driverId }) =>
    api.patch(`/bookings/${bookingId}/accept`, null, {
      params: { driverId },
    }),
  rejectBooking: ({ bookingId, driverId }) =>
    api.patch(`/bookings/${bookingId}/reject`, null, {
      params: { driverId },
    }),
  getPassengerBookings: (passengerId) => api.get(`/bookings/passenger/${passengerId}`),
  getBookingsByRide: (rideId) => api.get(`/bookings/ride/${rideId}`),
  getUserActivity: (userId) => api.get(`/users/${userId}/activity`),
  getFrequentDestinations: (userId) => api.get(`/users/${userId}/frequent-destinations`),
};

export default api;

import { apiService } from "../api/api";
import Card from "./Card";
import Badge from "./Badge";
import Button from "./Button";

function BookingList({ title, bookings, isDriverView = false, driverId, onDriverAction }) {
  const onAccept = async (bookingId) => {
    await apiService.acceptBooking({ bookingId, driverId });
    await onDriverAction?.();
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "PENDING":
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case "ACCEPTED":
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        );
      case "REJECTED":
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        );
      case "COMPLETED":
        return (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 1a1 1 0 000 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S0 15.523 0 10a1 1 0 00-2 0c0 6.627 5.373 12 12 12s12-5.373 12-12S15.627 0 9 0a1 1 0 000 2z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const statusBorderColor = {
    PENDING: "border-l-4 border-l-amber-400",
    ACCEPTED: "border-l-4 border-l-green-400",
    REJECTED: "border-l-4 border-l-red-400",
    COMPLETED: "border-l-4 border-l-cyan-400",
  };

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">{title}</h3>

      {!bookings?.length ? (
        <div className="text-center py-12">
          <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-gray-600 font-medium">No bookings to show</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className={`bg-gray-50 rounded-xl p-4 transition-all duration-200 hover:shadow-md hover:bg-gray-100 ${
                statusBorderColor[booking.status] || ""
              }`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      booking.status === "PENDING"
                        ? "bg-amber-100 text-amber-600"
                        : booking.status === "ACCEPTED"
                        ? "bg-green-100 text-green-600"
                        : booking.status === "REJECTED"
                        ? "bg-red-100 text-red-600"
                        : "bg-cyan-100 text-cyan-600"
                    }`}
                  >
                    {getStatusIcon(booking.status)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Booking #{booking.id}
                    </p>
                    <p className="text-xs text-gray-600">
                      Ride #{booking.ride?.id}
                    </p>
                  </div>
                </div>
                <Badge
                  status={
                    booking.status === "PENDING"
                      ? "pending"
                      : booking.status === "ACCEPTED"
                      ? "accepted"
                      : booking.status === "REJECTED"
                      ? "rejected"
                      : "completed"
                  }
                >
                  {booking.status}
                </Badge>
              </div>

              {/* Route */}
              <div className="mb-3 p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-sm font-semibold text-gray-900">
                  {booking.ride?.startPoint} → {booking.ride?.destination}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Route for Booking #{booking.id}
                </p>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Passenger
                  </p>
                  <p className="text-sm text-gray-900 mt-1">
                    {booking.passenger?.name || booking.passenger?.email || "Unknown"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Seats Requested
                  </p>
                  <p className="text-sm text-gray-900 mt-1 font-semibold">
                    {booking.seatsRequested} {booking.seatsRequested === 1 ? "seat" : "seats"}
                  </p>
                </div>
              </div>

              {/* Action Button */}
              {isDriverView && booking.status === "PENDING" && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => onAccept(booking.id)}
                  className="w-full"
                >
                  Accept Booking
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default BookingList;

import { useState } from "react";
import { apiService } from "../api/api";
import CreateRideForm from "./CreateRideForm";
import Button from "./Button";
import Card from "./Card";
import Badge from "./Badge";
import Input from "./Input";

function Dashboard({ session, rides, onRefresh, onRideAction, loading }) {
  const [requestSeats, setRequestSeats] = useState({});
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const isPassenger = session.role === "PASSENGER";
  const isDriver = session.role === "DRIVER";

  const requestRide = async (rideId) => {
    setError("");
    try {
      await apiService.requestRide({
        passengerId: session.user.id,
        rideId,
        seatsRequested: Number(requestSeats[rideId] || 1),
      });
      await onRideAction();
      setRequestSeats({});
    } catch (err) {
      setError(err.message);
    }
  };

  // Filter rides based on search and role
  const filteredRides = rides.filter((ride) => {
    const matchesSearch =
      ride.startPoint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ride.destination.toLowerCase().includes(searchTerm.toLowerCase());

    if (isDriver) {
      if (filterRole === "own") {
        return matchesSearch && ride?.driver?.id === session.user.id;
      } else if (filterRole === "others") {
        return matchesSearch && ride?.driver?.id !== session.user.id;
      }
    }

    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM15 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" />
                  <path d="M3 4a1 1 0 00-1 1v10a1 1 0 001 1h1.05a2.5 2.5 0 014.9 0H10a1 1 0 001-1V5a1 1 0 00-1-1H3zM14 7a1 1 0 00-1 1v6.05A2.5 2.5 0 0115.95 16H17a1 1 0 001-1v-5a1 1 0 00-.293-.707l-2-2A1 1 0 0015 7h-1z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-gray-900">CoRide</h1>
            </div>

            <div className="flex items-center space-x-4">
              <Badge status={isDriver ? "driver" : "passenger"}>
                {isDriver ? "Driver" : "Passenger"}
              </Badge>
              <div className="w-10 h-10 bg-gradient-to-br from-[#22C55E] to-[#16A34A] rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">{session.user.name?.charAt(0).toUpperCase()}</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            {isDriver ? "Manage Your Rides" : "Find a Ride"}
          </h2>
          <p className="text-gray-600">
            {isDriver
              ? "Create a new ride or manage your existing rides"
              : "Browse available rides and book your seat"}
          </p>
        </div>

        {/* Create Ride Form for Drivers */}
        {isDriver && <CreateRideForm driver={session.user} onCreated={onRideAction} />}

        {/* Search and Filter Section */}
        <Card className="p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <Input
              label="Search routes"
              placeholder="Search by starting point or destination..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={() => (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              )}
            />

            {isDriver && (
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">Filter</label>
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-[#22C55E] focus:border-transparent"
                >
                  <option value="all">All Rides</option>
                  <option value="own">My Rides</option>
                  <option value="others">Other Drivers</option>
                </select>
              </div>
            )}

            <div className="md:col-span-2 flex gap-3">
              <Button
                variant="secondary"
                size="md"
                onClick={onRefresh}
                icon={() => (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                )}
              >
                Refresh
              </Button>
            </div>
          </div>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Rides Section */}
        <div>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-6 h-40 animate-pulse bg-gray-100" />
              ))}
            </div>
          ) : filteredRides.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="flex justify-center mb-4">
                <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No rides found</h3>
              <p className="text-gray-600">Try adjusting your search or filters</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredRides.map((ride) => {
                const ownedByCurrentDriver = isDriver && ride?.driver?.id === session.user.id;
                const availableSeatsCount = parseInt(ride.availableSeats) || 0;

                return (
                  <Card key={ride.id} className="p-6 hover hover:shadow-lg">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">
                          {ride.startPoint} → {ride.destination}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {new Date(ride.startTime).toLocaleDateString()} at{" "}
                          {new Date(ride.startTime).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <Badge status="default">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M13 7H7v6h6V7z" />
                        </svg>
                        {availableSeatsCount} seat{availableSeatsCount !== 1 ? "s" : ""}
                      </Badge>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-gray-200 my-4"></div>

                    {/* Driver Info */}
                    <div className="flex items-center space-x-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-semibold">
                          {(ride?.driver?.name?.charAt(0) || ride?.driver?.email?.charAt(0) || "?").toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {ride?.driver?.name || ride?.driver?.email || "Unknown Driver"}
                        </p>
                        <p className="text-xs text-gray-600">{ride?.driver?.email || ""}</p>
                      </div>
                    </div>

                    {/* Action Section */}
                    {isPassenger && !ownedByCurrentDriver ? (
                      <div className="flex gap-3">
                        <input
                          type="number"
                          min="1"
                          max={availableSeatsCount}
                          value={requestSeats[ride.id] || 1}
                          onChange={(e) =>
                            setRequestSeats((prev) => ({
                              ...prev,
                              [ride.id]: Math.min(
                                Math.max(1, parseInt(e.target.value) || 1),
                                availableSeatsCount
                              ),
                            }))
                          }
                          className="w-20 px-3 py-2.5 rounded-lg border border-gray-300 text-center focus:ring-2 focus:ring-[#22C55E] focus:border-transparent"
                        />
                        <Button
                          variant="primary"
                          size="md"
                          onClick={() => requestRide(ride.id)}
                          className="flex-1"
                        >
                          Request Ride
                        </Button>
                      </div>
                    ) : ownedByCurrentDriver ? (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-center">
                        <p className="text-sm font-medium text-green-700">Your Ride</p>
                      </div>
                    ) : null}
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

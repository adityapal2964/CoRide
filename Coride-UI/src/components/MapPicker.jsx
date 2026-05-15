import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DEFAULT_CENTER = { lat: 28.6139, lng: 77.209 };

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const pickupIcon = new L.Icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const destinationIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png",
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function ClickHandler({ selectionMode, onPickupChange, onDropoffChange }) {
  useMapEvents({
    click(event) {
      const lat = Number(event.latlng.lat);
      const lng = Number(event.latlng.lng);
      const payload = {
        location: { lat, lng },
        address: "",
      };

      if (selectionMode === "pickup") {
        onPickupChange?.(payload);
        return;
      }

      onDropoffChange?.(payload);
    },
  });

  return null;
}

function ViewportController({ pickupLocation, dropoffLocation }) {
  const map = useMap();

  useEffect(() => {
    if (pickupLocation && dropoffLocation) {
      const bounds = L.latLngBounds(
        [pickupLocation.lat, pickupLocation.lng],
        [dropoffLocation.lat, dropoffLocation.lng]
      );
      map.fitBounds(bounds, { padding: [30, 30] });
      return;
    }

    if (pickupLocation) {
      map.setView([pickupLocation.lat, pickupLocation.lng], 13);
    } else if (dropoffLocation) {
      map.setView([dropoffLocation.lat, dropoffLocation.lng], 13);
    }
  }, [map, pickupLocation, dropoffLocation]);

  return null;
}

function MapPickerInner({
  initialPickup,
  initialDropoff,
  initialPickupAddress,
  initialDropoffAddress,
  onPickupChange,
  onDropoffChange,
}) {
  const [pickupLocation, setPickupLocation] = useState(initialPickup ?? null);
  const [dropoffLocation, setDropoffLocation] = useState(initialDropoff ?? null);
  const [pickupAddress, setPickupAddress] = useState(initialPickupAddress ?? "");
  const [dropoffAddress, setDropoffAddress] = useState(initialDropoffAddress ?? "");
  const [selectionMode, setSelectionMode] = useState("pickup");

  useEffect(() => {
    setPickupLocation(initialPickup ?? null);
  }, [initialPickup?.lat, initialPickup?.lng]);

  useEffect(() => {
    setDropoffLocation(initialDropoff ?? null);
  }, [initialDropoff?.lat, initialDropoff?.lng]);

  useEffect(() => {
    setPickupAddress(initialPickupAddress ?? "");
  }, [initialPickupAddress]);

  useEffect(() => {
    setDropoffAddress(initialDropoffAddress ?? "");
  }, [initialDropoffAddress]);

  const mapCenter = useMemo(
    () => pickupLocation || dropoffLocation || DEFAULT_CENTER,
    [pickupLocation, dropoffLocation]
  );

  const renderLocationText = (location, address) => {
    if (!location) return "Tap on the map to set location";

    const lat = location.lat.toFixed(6);
    const lng = location.lng.toFixed(6);
    const coords = `${lng}, ${lat}`;
    return address ? `${address} (${coords})` : coords;
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectionMode("pickup")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold ${
            selectionMode === "pickup"
              ? "bg-blue-600 text-white"
              : "border border-slate-300 bg-white text-slate-700"
          }`}
        >
          Set Pickup
        </button>
        <button
          type="button"
          onClick={() => setSelectionMode("dropoff")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold ${
            selectionMode === "dropoff"
              ? "bg-red-600 text-white"
              : "border border-slate-300 bg-white text-slate-700"
          }`}
        >
          Set Destination
        </button>
        <span className="text-xs font-medium text-slate-500">
          Mode: {selectionMode === "pickup" ? "Pickup" : "Destination"}
        </span>
      </div>

      <div className="h-64 overflow-hidden rounded-xl border border-slate-200 sm:h-80">
        <MapContainer
          center={[mapCenter.lat, mapCenter.lng]}
          zoom={12}
          scrollWheelZoom
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <ClickHandler
            selectionMode={selectionMode}
            onPickupChange={(data) => {
              setPickupLocation(data.location);
              setPickupAddress("");
              onPickupChange?.(data);
            }}
            onDropoffChange={(data) => {
              setDropoffLocation(data.location);
              setDropoffAddress("");
              onDropoffChange?.(data);
            }}
          />

          <ViewportController pickupLocation={pickupLocation} dropoffLocation={dropoffLocation} />

          {pickupLocation && (
            <Marker position={[pickupLocation.lat, pickupLocation.lng]} icon={pickupIcon} />
          )}

          {dropoffLocation && (
            <Marker position={[dropoffLocation.lat, dropoffLocation.lng]} icon={destinationIcon} />
          )}
        </MapContainer>
      </div>

      <div className="grid grid-cols-1 gap-2 text-xs text-slate-600 sm:grid-cols-2">
        <div className="rounded-lg border border-blue-100 bg-blue-50 p-2">
          <p className="font-semibold text-blue-700">Pickup</p>
          <p className="mt-1 break-words">{renderLocationText(pickupLocation, pickupAddress)}</p>
        </div>
        <div className="rounded-lg border border-red-100 bg-red-50 p-2">
          <p className="font-semibold text-red-700">Destination</p>
          <p className="mt-1 break-words">{renderLocationText(dropoffLocation, dropoffAddress)}</p>
        </div>
      </div>
    </div>
  );
}

function MapPicker(props) {
  return <MapPickerInner {...props} />;
}

export default MapPicker;

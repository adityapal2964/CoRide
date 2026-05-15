import * as turf from '@turf/helpers';
import distance from '@turf/distance';
import buffer from '@turf/buffer';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';

/**
 * Ride Matching Utility - Advanced Spatial Calculations
 * 
 * Features:
 * 1. Radius Search: Filter rides within 2km of pickup and drop-off
 * 2. Route Intersection: Find rides that pass through user's route
 * 3. Proximity Ranking: Sort results by distance proximity
 */

const PICKUP_RADIUS_KM = 2;
const DROPOFF_RADIUS_KM = 2;
const UNIT = 'kilometers';

/**
 * Calculate distance between two geographic points
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lng1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lng2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const point1 = turf.point([lng1, lat1]);
  const point2 = turf.point([lng2, lat2]);
  return distance(point1, point2, { units: UNIT });
}

/**
 * Check if a point is within a radius of another point
 * @param {number} centerLat - Center latitude
 * @param {number} centerLng - Center longitude
 * @param {number} pointLat - Point latitude to check
 * @param {number} pointLng - Point longitude to check
 * @param {number} radiusKm - Search radius in km
 * @returns {boolean} True if point is within radius
 */
export function isPointWithinRadius(centerLat, centerLng, pointLat, pointLng, radiusKm) {
  const dist = calculateDistance(centerLat, centerLng, pointLat, pointLng);
  return dist <= radiusKm;
}

/**
 * Filter rides by proximity (radius search)
 * A ride matches if:
 * - Ride pickup is within 2km of user's pickup
 * - Ride drop-off is within 2km of user's drop-off
 * 
 * @param {Array} rides - Array of ride objects with startLocation and endLocation (as [lat, lng] or {lat, lng})
 * @param {number} userPickupLat - User's pickup latitude
 * @param {number} userPickupLng - User's pickup longitude
 * @param {number} userDropoffLat - User's drop-off latitude
 * @param {number} userDropoffLng - User's drop-off longitude
 * @returns {Array} Filtered rides matching proximity criteria
 */
export function filterRidesByProximity(
  rides,
  userPickupLat,
  userPickupLng,
  userDropoffLat,
  userDropoffLng
) {
  return rides.filter((ride) => {
    // Extract coordinates from ride object
    const ridePickupCoords = extractCoordinates(ride.startLocation);
    const rideDropoffCoords = extractCoordinates(ride.endLocation);

    if (!ridePickupCoords || !rideDropoffCoords) {
      return false;
    }

    const [ridePickupLat, ridePickupLng] = ridePickupCoords;
    const [rideDropoffLat, rideDropoffLng] = rideDropoffCoords;

    // Check if ride pickup is within 2km of user pickup
    const pickupMatch = isPointWithinRadius(
      userPickupLat,
      userPickupLng,
      ridePickupLat,
      ridePickupLng,
      PICKUP_RADIUS_KM
    );

    // Check if ride drop-off is within 2km of user drop-off
    const dropoffMatch = isPointWithinRadius(
      userDropoffLat,
      userDropoffLng,
      rideDropoffLat,
      rideDropoffLng,
      DROPOFF_RADIUS_KM
    );

    return pickupMatch && dropoffMatch;
  });
}

/**
 * Check if a point lies on a line (within tolerance)
 * Uses point-in-polygon detection with buffered line
 * 
 * @param {number} pointLat - Point latitude
 * @param {number} pointLng - Point longitude
 * @param {number} lineLat1 - Line start latitude
 * @param {number} lineLng1 - Line start longitude
 * @param {number} lineLat2 - Line end latitude
 * @param {number} lineLng2 - Line end longitude
 * @param {number} toleranceKm - Tolerance distance in km (default: 0.5km)
 * @returns {boolean} True if point is on or near the line
 */
export function isPointOnLine(pointLat, pointLng, lineLat1, lineLng1, lineLat2, lineLng2, toleranceKm = 0.5) {
  const point = turf.point([pointLng, pointLat]);
  const lineStart = turf.point([lineLng1, lineLat1]);
  const lineEnd = turf.point([lineLng2, lineLat2]);

  // Create a line
  const line = turf.lineString([
    [lineLng1, lineLat1],
    [lineLng2, lineLat2],
  ]);

  // Buffer the line to create a polygon (tolerance zone)
  const buffered = buffer(line, toleranceKm, { units: UNIT });

  // Check if point is within the buffered zone
  return booleanPointInPolygon(point, buffered);
}

/**
 * Find rides that pass through user's route (intermediate stops)
 * A ride matches if:
 * - User pickup is on the route from ride start to ride end
 * - User drop-off is on the route from ride start to ride end
 * - User drop-off is "after" user pickup on the route
 * 
 * @param {Array} rides - Array of ride objects
 * @param {number} userPickupLat - User's pickup latitude
 * @param {number} userPickupLng - User's pickup longitude
 * @param {number} userDropoffLat - User's drop-off latitude
 * @param {number} userDropoffLng - User's drop-off longitude
 * @returns {Array} Rides that pass through user's route
 */
export function filterRidesByRouteIntersection(
  rides,
  userPickupLat,
  userPickupLng,
  userDropoffLat,
  userDropoffLng
) {
  return rides.filter((ride) => {
    const ridePickupCoords = extractCoordinates(ride.startLocation);
    const rideDropoffCoords = extractCoordinates(ride.endLocation);

    if (!ridePickupCoords || !rideDropoffCoords) {
      return false;
    }

    const [ridePickupLat, ridePickupLng] = ridePickupCoords;
    const [rideDropoffLat, rideDropoffLng] = rideDropoffCoords;

    // Check if user pickup is on the ride's route
    const pickupOnRoute = isPointOnLine(
      userPickupLat,
      userPickupLng,
      ridePickupLat,
      ridePickupLng,
      rideDropoffLat,
      rideDropoffLng
    );

    if (!pickupOnRoute) {
      return false;
    }

    // Check if user drop-off is on the ride's route
    const dropoffOnRoute = isPointOnLine(
      userDropoffLat,
      userDropoffLng,
      ridePickupLat,
      ridePickupLng,
      rideDropoffLat,
      rideDropoffLng
    );

    if (!dropoffOnRoute) {
      return false;
    }

    // Verify that drop-off is "after" pickup by checking distances
    // Drop-off should be closer to ride's end point than pickup
    const pickupToRideEnd = calculateDistance(userPickupLat, userPickupLng, rideDropoffLat, rideDropoffLng);
    const dropoffToRideEnd = calculateDistance(userDropoffLat, userDropoffLng, rideDropoffLat, rideDropoffLng);

    return dropoffToRideEnd < pickupToRideEnd;
  });
}

/**
 * Combined ride matching: proximity + route intersection
 * Returns rides sorted by distance to pickup location
 * 
 * @param {Array} rides - Array of ride objects
 * @param {number} userPickupLat - User's pickup latitude
 * @param {number} userPickupLng - User's pickup longitude
 * @param {number} userDropoffLat - User's drop-off latitude
 * @param {number} userDropoffLng - User's drop-off longitude
 * @returns {Array} Matched and sorted rides
 */
export function findMatchedRides(
  rides,
  userPickupLat,
  userPickupLng,
  userDropoffLat,
  userDropoffLng
) {
  // Get rides matching both proximity and route intersection
  const proximityMatches = filterRidesByProximity(
    rides,
    userPickupLat,
    userPickupLng,
    userDropoffLat,
    userDropoffLng
  );

  const routeMatches = filterRidesByRouteIntersection(
    rides,
    userPickupLat,
    userPickupLng,
    userDropoffLat,
    userDropoffLng
  );

  // Combine results (prioritize route matches, then proximity matches)
  const combined = [
    ...routeMatches,
    ...proximityMatches.filter((ride) => !routeMatches.find((r) => r.id === ride.id)),
  ];

  // Remove duplicates and sort by distance to pickup
  const unique = Array.from(new Map(combined.map((ride) => [ride.id, ride])).values());

  return unique.sort((rideA, rideB) => {
    const coordsA = extractCoordinates(rideA.startLocation);
    const coordsB = extractCoordinates(rideB.startLocation);

    if (!coordsA || !coordsB) return 0;

    const distA = calculateDistance(
      userPickupLat,
      userPickupLng,
      coordsA[0],
      coordsA[1]
    );
    const distB = calculateDistance(
      userPickupLat,
      userPickupLng,
      coordsB[0],
      coordsB[1]
    );

    return distA - distB;
  });
}

/**
 * Extract latitude and longitude from various location formats
 * Supports:
 * - { lat: number, lng: number }
 * - { latitude: number, longitude: number }
 * - [lat, lng]
 * - GeoJSON Point geometry
 * 
 * @param {*} location - Location in any supported format
 * @returns {Array|null} [lat, lng] or null if invalid
 */
export function extractCoordinates(location) {
  if (!location) return null;

  // Array format: [lat, lng]
  if (Array.isArray(location) && location.length === 2) {
    const [lat, lng] = location;
    if (typeof lat === 'number' && typeof lng === 'number') {
      return [lat, lng];
    }
  }

  // Object format with lat/lng properties
  if (typeof location === 'object') {
    if ('lat' in location && 'lng' in location) {
      return [location.lat, location.lng];
    }
    if ('latitude' in location && 'longitude' in location) {
      return [location.latitude, location.longitude];
    }
    // GeoJSON Point geometry
    if (location.type === 'Point' && Array.isArray(location.coordinates)) {
      const [lng, lat] = location.coordinates;
      return [lat, lng];
    }
    // PostGIS Point-like object
    if ('x' in location && 'y' in location) {
      return [location.y, location.x];
    }
  }

  return null;
}

/**
 * Calculate ride match score based on distance and route proximity
 * Used for ranking search results
 * 
 * @param {Object} ride - Ride object
 * @param {number} userPickupLat - User's pickup latitude
 * @param {number} userPickupLng - User's pickup longitude
 * @param {number} userDropoffLat - User's drop-off latitude
 * @param {number} userDropoffLng - User's drop-off longitude
 * @returns {number} Score (higher is better)
 */
export function calculateRideMatchScore(
  ride,
  userPickupLat,
  userPickupLng,
  userDropoffLat,
  userDropoffLng
) {
  const ridePickupCoords = extractCoordinates(ride.startLocation);
  const rideDropoffCoords = extractCoordinates(ride.endLocation);

  if (!ridePickupCoords || !rideDropoffCoords) {
    return 0;
  }

  const [ridePickupLat, ridePickupLng] = ridePickupCoords;
  const [rideDropoffLat, rideDropoffLng] = rideDropoffCoords;

  // Distance scoring (closer is better, max 5 points)
  const pickupDistance = calculateDistance(
    userPickupLat,
    userPickupLng,
    ridePickupLat,
    ridePickupLng
  );
  const pickupScore = Math.max(0, 5 - pickupDistance);

  const dropoffDistance = calculateDistance(
    userDropoffLat,
    userDropoffLng,
    rideDropoffLat,
    rideDropoffLng
  );
  const dropoffScore = Math.max(0, 5 - dropoffDistance);

  // Route intersection bonus (higher score)
  const pickupOnRoute = isPointOnLine(
    userPickupLat,
    userPickupLng,
    ridePickupLat,
    ridePickupLng,
    rideDropoffLat,
    rideDropoffLng
  );
  const dropoffOnRoute = isPointOnLine(
    userDropoffLat,
    userDropoffLng,
    ridePickupLat,
    ridePickupLng,
    rideDropoffLat,
    rideDropoffLng
  );

  const routeBonus = pickupOnRoute && dropoffOnRoute ? 10 : 0;

  return pickupScore + dropoffScore + routeBonus;
}

/**
 * Get detailed match information for a ride
 * Useful for debugging and UI display
 * 
 * @param {Object} ride - Ride object
 * @param {number} userPickupLat - User's pickup latitude
 * @param {number} userPickupLng - User's pickup longitude
 * @param {number} userDropoffLat - User's drop-off latitude
 * @param {number} userDropoffLng - User's drop-off longitude
 * @returns {Object} Detailed match information
 */
export function getMatchDetails(
  ride,
  userPickupLat,
  userPickupLng,
  userDropoffLat,
  userDropoffLng
) {
  const ridePickupCoords = extractCoordinates(ride.startLocation);
  const rideDropoffCoords = extractCoordinates(ride.endLocation);

  if (!ridePickupCoords || !rideDropoffCoords) {
    return null;
  }

  const [ridePickupLat, ridePickupLng] = ridePickupCoords;
  const [rideDropoffLat, rideDropoffLng] = rideDropoffCoords;

  const pickupDistance = calculateDistance(
    userPickupLat,
    userPickupLng,
    ridePickupLat,
    ridePickupLng
  );

  const dropoffDistance = calculateDistance(
    userDropoffLat,
    userDropoffLng,
    rideDropoffLat,
    rideDropoffLng
  );

  const pickupInRadius = pickupDistance <= PICKUP_RADIUS_KM;
  const dropoffInRadius = dropoffDistance <= DROPOFF_RADIUS_KM;

  const pickupOnRoute = isPointOnLine(
    userPickupLat,
    userPickupLng,
    ridePickupLat,
    ridePickupLng,
    rideDropoffLat,
    rideDropoffLng
  );

  const dropoffOnRoute = isPointOnLine(
    userDropoffLat,
    userDropoffLng,
    ridePickupLat,
    ridePickupLng,
    rideDropoffLat,
    rideDropoffLng
  );

  return {
    matchType: pickupOnRoute && dropoffOnRoute ? 'route-match' : 'proximity-match',
    pickupDistance: parseFloat(pickupDistance.toFixed(2)),
    dropoffDistance: parseFloat(dropoffDistance.toFixed(2)),
    pickupInRadius,
    dropoffInRadius,
    pickupOnRoute,
    dropoffOnRoute,
    score: calculateRideMatchScore(
      ride,
      userPickupLat,
      userPickupLng,
      userDropoffLat,
      userDropoffLng
    ),
  };
}

export default {
  calculateDistance,
  isPointWithinRadius,
  filterRidesByProximity,
  isPointOnLine,
  filterRidesByRouteIntersection,
  findMatchedRides,
  extractCoordinates,
  calculateRideMatchScore,
  getMatchDetails,
};

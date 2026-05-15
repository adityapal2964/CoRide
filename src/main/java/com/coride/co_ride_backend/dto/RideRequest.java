package com.coride.co_ride_backend.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonAlias;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RideRequest {

    private DriverRef driver;
    private String startPoint;
    private String destination;
    private LocationPayload startLocation;
    private LocationPayload endLocation;
    private LocalDateTime startTime;
    private int availableSeats;

    @Getter
    @Setter
    public static class DriverRef {
        private Long id;
    }

    @Getter
    @Setter
    public static class LocationPayload {
        // Preferred payload from frontend: { "x": lng, "y": lat }
        @JsonAlias({"longitude", "lng"})
        private Double x;

        @JsonAlias({"latitude", "lat"})
        private Double y;

        // Optional GeoJSON support: { "coordinates": [lng, lat] }
        private List<Double> coordinates;

        public Double resolveLongitude() {
            if (x != null) {
                return x;
            }
            if (coordinates != null && coordinates.size() >= 2) {
                return coordinates.get(0);
            }
            return null;
        }

        public Double resolveLatitude() {
            if (y != null) {
                return y;
            }
            if (coordinates != null && coordinates.size() >= 2) {
                return coordinates.get(1);
            }
            return null;
        }
    }
}

package com.coride.co_ride_backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.coride.co_ride_backend.dto.RideRequest;
import com.coride.co_ride_backend.entity.Ride;
import com.coride.co_ride_backend.entity.User;
import com.coride.co_ride_backend.exception.BookingException;
import com.coride.co_ride_backend.repo.RideRepo;
import com.coride.co_ride_backend.repo.UserRepo;
import com.coride.co_ride_backend.util.GeometryUtils;

import lombok.AllArgsConstructor;

@AllArgsConstructor
@Service
public class RideService {
    
    private final RideRepo rideRepo;
    private final UserRepo userRepo;
    private final GeometryUtils geometryUtils;

    public ResponseEntity<?> createRide(RideRequest rideRequest) {
        if (rideRequest == null) {
            throw new BookingException("Ride request body is missing");
        }

        // Validate driver exists
        if (rideRequest.getDriver() == null || rideRequest.getDriver().getId() == null) {
            throw new BookingException("Driver ID must be provided");
        }
        
        Optional<User> driverOpt = userRepo.findById(rideRequest.getDriver().getId());
        if (!driverOpt.isPresent()) {
            throw new BookingException("Driver not found with ID: " + rideRequest.getDriver().getId());
        }

        Double startLng = rideRequest.getStartLocation() != null ? rideRequest.getStartLocation().resolveLongitude() : null;
        Double startLat = rideRequest.getStartLocation() != null ? rideRequest.getStartLocation().resolveLatitude() : null;
        Double endLng = rideRequest.getEndLocation() != null ? rideRequest.getEndLocation().resolveLongitude() : null;
        Double endLat = rideRequest.getEndLocation() != null ? rideRequest.getEndLocation().resolveLatitude() : null;

        if (startLng == null || startLat == null || endLng == null || endLat == null) {
            throw new BookingException("Both startLocation and endLocation must provide longitude/latitude");
        }

        Ride ride = new Ride();
        ride.setDriver(driverOpt.get());
        ride.setStartPoint(rideRequest.getStartPoint());
        ride.setDestination(rideRequest.getDestination());
        ride.setStartTime(rideRequest.getStartTime());
        ride.setAvailableSeats(rideRequest.getAvailableSeats());
        ride.setStartLocation(geometryUtils.createPoint(startLng, startLat));
        ride.setEndLocation(geometryUtils.createPoint(endLng, endLat));
        
        // Validate ride details
        if (ride.getStartPoint() == null || ride.getStartPoint().trim().isEmpty()) {
            throw new BookingException("Start point cannot be empty");
        }
        
        if (ride.getDestination() == null || ride.getDestination().trim().isEmpty()) {
            throw new BookingException("Destination cannot be empty");
        }
        
        if (ride.getStartTime() == null) {
            throw new BookingException("Start time must be provided");
        }
        
        if (ride.getAvailableSeats() <= 0) {
            throw new BookingException("Available seats must be greater than 0");
        }

        Ride savedRide = rideRepo.save(ride);
        return ResponseEntity.ok(savedRide);
    }

    public List<Ride> getAllRides() {
        return rideRepo.findAll();
    }
    
    public ResponseEntity<?> getRideById(Long id) {
        Optional<Ride> ride = rideRepo.findById(id);
        if (!ride.isPresent()) {
            throw new BookingException("Ride not found with ID: " + id);
        }
        return ResponseEntity.ok(ride.get());
    }
}

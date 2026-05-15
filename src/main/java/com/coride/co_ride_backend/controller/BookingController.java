package com.coride.co_ride_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.coride.co_ride_backend.service.BookingService;

import lombok.AllArgsConstructor;

@RestController
@AllArgsConstructor
@RequestMapping("/api/bookings")
public class BookingController {
    
    private final BookingService bookingService;
    
    /**
     * POST /api/bookings/request - Passenger requests a ride
     */
    @PostMapping("/request")
    public ResponseEntity<?> requestRide(@RequestBody BookingRequest bookingRequest) {
        return bookingService.requestRide(
            bookingRequest.getPassengerId(),
            bookingRequest.getRideId(),
            bookingRequest.getSeatsRequested()
        );
    }
    
    /**
     * PATCH /api/bookings/{id}/accept?driverId=... - Driver accepts a booking
     */
    @PatchMapping("/{id}/accept")
    public ResponseEntity<?> acceptBooking(
            @PathVariable Long id,
            @RequestParam Long driverId) {
        return bookingService.acceptBooking(id, driverId);
    }
    
    /**
     * PATCH /api/bookings/{id}/reject - Driver rejects a booking
     */
    @PatchMapping("/{id}/reject")
    public ResponseEntity<?> rejectBooking(
            @PathVariable Long id,
            @RequestParam Long driverId) {
        return bookingService.rejectBooking(id, driverId);
    }
    
    /**
     * PATCH /api/bookings/{id}/complete - Complete a booking
     */
    @PatchMapping("/{id}/complete")
    public ResponseEntity<?> completeBooking(@PathVariable Long id) {
        return bookingService.completeBooking(id);
    }
    
    /**
     * GET /api/bookings/passenger/{passengerId} - Get passenger's bookings
     */
    @GetMapping("/passenger/{passengerId}")
    public ResponseEntity<?> getBookingsByPassenger(@PathVariable Long passengerId) {
        return bookingService.getBookingsByPassenger(passengerId);
    }
    
    /**
     * GET /api/bookings/ride/{rideId} - Get bookings for a ride
     */
    @GetMapping("/ride/{rideId}")
    public ResponseEntity<?> getBookingsByRide(@PathVariable Long rideId) {
        return bookingService.getBookingsByRide(rideId);
    }
}

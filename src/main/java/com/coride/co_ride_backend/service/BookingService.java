package com.coride.co_ride_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.coride.co_ride_backend.controller.BookingResponse;
import com.coride.co_ride_backend.entity.Booking;
import com.coride.co_ride_backend.entity.BookingStatus;
import com.coride.co_ride_backend.entity.Ride;
import com.coride.co_ride_backend.entity.User;
import com.coride.co_ride_backend.exception.BookingException;
import com.coride.co_ride_backend.repo.BookingRepo;
import com.coride.co_ride_backend.repo.RideRepo;
import com.coride.co_ride_backend.repo.UserRepo;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class BookingService {
    
    private final BookingRepo bookingRepo;
    private final UserRepo userRepo;
    private final RideRepo rideRepo;
    
    /**
     * Passenger requests a ride
     */
    @Transactional
    public ResponseEntity<?> requestRide(Long passengerId, Long rideId, int seatsRequested) {
        // Validate passenger exists
        Optional<User> passengerOpt = userRepo.findById(passengerId);
        if (!passengerOpt.isPresent()) {
            throw new BookingException("Passenger not found with ID: " + passengerId);
        }
        User passenger = passengerOpt.get();
        
        // Validate ride exists
        Optional<Ride> rideOpt = rideRepo.findById(rideId);
        if (!rideOpt.isPresent()) {
            throw new BookingException("Ride not found with ID: " + rideId);
        }
        Ride ride = rideOpt.get();

        // Prevent drivers from booking their own rides
        if (ride.getDriver() != null && ride.getDriver().getId().equals(passengerId)) {
            throw new BookingException("Self-booking is not allowed.");
        }
        
        // Validate seats requested
        if (seatsRequested <= 0) {
            throw new BookingException("Seats requested must be greater than 0");
        }
        
        // Check if ride has enough available seats
        if (ride.getAvailableSeats() < seatsRequested) {
            throw new BookingException(
                "Not enough seats available. Requested: " + seatsRequested + 
                ", Available: " + ride.getAvailableSeats()
            );
        }
        
        // Check if passenger already has a pending booking for this ride
        List<Booking> existingBookings = bookingRepo.findByRideIdAndStatus(rideId, BookingStatus.PENDING);
        boolean alreadyBooked = existingBookings.stream()
            .anyMatch(b -> b.getPassenger().getId().equals(passengerId));
        
        if (alreadyBooked) {
            throw new BookingException("You already have a pending booking for this ride");
        }
        
        // Create new booking
        Booking booking = new Booking();
        booking.setPassenger(passenger);
        booking.setRide(ride);
        booking.setSeatsRequested(seatsRequested);
        booking.setStatus(BookingStatus.PENDING);
        booking.setRequestedAt(LocalDateTime.now());
        
        Booking savedBooking = bookingRepo.save(booking);
        return ResponseEntity.ok(savedBooking);
    }
    
    /**
     * Driver accepts a booking and decrements available seats
     */
    @Transactional
    public ResponseEntity<?> acceptBooking(Long bookingId, Long driverId) {
        // Validate booking exists
        Optional<Booking> bookingOpt = bookingRepo.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            throw new BookingException("Booking not found with ID: " + bookingId);
        }
        Booking booking = bookingOpt.get();
        
        // Validate driver exists
        Optional<User> driverOpt = userRepo.findById(driverId);
        if (!driverOpt.isPresent()) {
            throw new BookingException("Driver not found with ID: " + driverId);
        }
        
        // Validate booking status is PENDING
        if (!booking.getStatus().equals(BookingStatus.PENDING)) {
            throw new BookingException(
                "Cannot accept booking with status: " + booking.getStatus() + 
                ". Only PENDING bookings can be accepted."
            );
        }
        
        // Get the ride associated with the booking
        Ride ride = booking.getRide();
        
        // Validate driver is the actual driver of the ride
        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BookingException(
                "Driver ID " + driverId + " is not the driver of this ride. " +
                "Ride driver ID: " + ride.getDriver().getId()
            );
        }
        
        // Validate enough seats are available
        int remainingSeats = ride.getAvailableSeats() - booking.getSeatsRequested();
        if (remainingSeats < 0) {
            throw new BookingException(
                "Cannot accept booking. Not enough seats available. " +
                "Available: " + ride.getAvailableSeats() + 
                ", Requested: " + booking.getSeatsRequested()
            );
        }
        
        // Update booking status
        booking.setStatus(BookingStatus.ACCEPTED);
        
        // Decrement available seats in the ride
        ride.setAvailableSeats(remainingSeats);
        
        // Save both entities
        bookingRepo.save(booking);
        rideRepo.save(ride);
        
        return ResponseEntity.ok(new BookingResponse(
            booking.getId(),
            booking.getStatus(),
            "Booking accepted successfully. Seats decremented from " + 
            (remainingSeats + booking.getSeatsRequested()) + " to " + remainingSeats
        ));
    }
    
    /**
     * Driver rejects a booking
     */
    @Transactional
    public ResponseEntity<?> rejectBooking(Long bookingId, Long driverId) {
        // Validate booking exists
        Optional<Booking> bookingOpt = bookingRepo.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            throw new BookingException("Booking not found with ID: " + bookingId);
        }
        Booking booking = bookingOpt.get();
        
        // Validate driver exists
        Optional<User> driverOpt = userRepo.findById(driverId);
        if (!driverOpt.isPresent()) {
            throw new BookingException("Driver not found with ID: " + driverId);
        }
        
        // Validate booking status is PENDING
        if (!booking.getStatus().equals(BookingStatus.PENDING)) {
            throw new BookingException(
                "Cannot reject booking with status: " + booking.getStatus() + 
                ". Only PENDING bookings can be rejected."
            );
        }
        
        // Get the ride and validate driver
        Ride ride = booking.getRide();
        if (!ride.getDriver().getId().equals(driverId)) {
            throw new BookingException(
                "Driver ID " + driverId + " is not the driver of this ride"
            );
        }
        
        // Update booking status
        booking.setStatus(BookingStatus.REJECTED);
        bookingRepo.save(booking);
        
        return ResponseEntity.ok(new BookingResponse(
            booking.getId(),
            booking.getStatus(),
            "Booking rejected successfully"
        ));
    }
    
    /**
     * Complete a booking
     */
    @Transactional
    public ResponseEntity<?> completeBooking(Long bookingId) {
        // Validate booking exists
        Optional<Booking> bookingOpt = bookingRepo.findById(bookingId);
        if (!bookingOpt.isPresent()) {
            throw new BookingException("Booking not found with ID: " + bookingId);
        }
        Booking booking = bookingOpt.get();
        
        // Validate booking status is ACCEPTED
        if (!booking.getStatus().equals(BookingStatus.ACCEPTED)) {
            throw new BookingException(
                "Cannot complete booking with status: " + booking.getStatus() + 
                ". Only ACCEPTED bookings can be completed."
            );
        }
        
        // Update booking status
        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepo.save(booking);
        
        return ResponseEntity.ok(new BookingResponse(
            booking.getId(),
            booking.getStatus(),
            "Booking completed successfully"
        ));
    }
    
    /**
     * Get bookings by passenger
     */
    public ResponseEntity<?> getBookingsByPassenger(Long passengerId) {
        Optional<User> passengerOpt = userRepo.findById(passengerId);
        if (!passengerOpt.isPresent()) {
            throw new BookingException("Passenger not found with ID: " + passengerId);
        }
        
        List<Booking> bookings = bookingRepo.findByPassengerId(passengerId);
        return ResponseEntity.ok(bookings);
    }
    
    /**
     * Get bookings by ride
     */
    public ResponseEntity<?> getBookingsByRide(Long rideId) {
        Optional<Ride> rideOpt = rideRepo.findById(rideId);
        if (!rideOpt.isPresent()) {
            throw new BookingException("Ride not found with ID: " + rideId);
        }
        
        List<Booking> bookings = bookingRepo.findByRideId(rideId);
        return ResponseEntity.ok(bookings);
    }
}

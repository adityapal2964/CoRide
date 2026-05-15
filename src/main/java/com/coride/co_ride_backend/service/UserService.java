package com.coride.co_ride_backend.service;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.coride.co_ride_backend.dto.UserActivityDto;
import com.coride.co_ride_backend.entity.Booking;
import com.coride.co_ride_backend.entity.Ride;
import com.coride.co_ride_backend.entity.User;
import com.coride.co_ride_backend.exception.BookingException;
import com.coride.co_ride_backend.exception.InvalidEmailException;
import com.coride.co_ride_backend.repo.BookingRepo;
import com.coride.co_ride_backend.repo.RideRepo;
import com.coride.co_ride_backend.repo.UserRepo;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class UserService {

    private final UserRepo userRepo;
    private final RideRepo rideRepo;
    private final BookingRepo bookingRepo;

    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    public User getUserById(Long id) {
        return userRepo.findById(id).orElse(null);
    }

    public ResponseEntity<?> addUser(User user) {
        if(user.getEmail() == null || user.getPassword() == null) {
            return ResponseEntity.badRequest().body("Invalid user data");
        }
        if(!user.getEmail().endsWith("@niet.co.in")) {
            throw new InvalidEmailException(
                "Registration is restricted to NIET college email addresses only. " +
                "Please use an email ending with @niet.co.in"
            );
        }
        if(userRepo.findByEmail(user.getEmail())!=null) {
            return ResponseEntity.badRequest().body("User with this email already exists");
        }
        User savedUser = userRepo.save(user);
        return ResponseEntity.ok(savedUser);
    }

    public UserActivityDto getUserActivity(Long userId) {
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new BookingException("User not found with ID: " + userId));

        List<Ride> hostedRides = rideRepo.findByDriverId(userId);

        List<Booking> requestedBookings = bookingRepo.findByPassengerId(userId);

        return new UserActivityDto(user.getId(), hostedRides, requestedBookings);
    }

    public List<String> getFrequentDestinations(Long userId) {
        // Verify user exists
        userRepo.findById(userId)
            .orElseThrow(() -> new BookingException("User not found with ID: " + userId));

        // Get destinations from passenger bookings
        List<String> passengerDestinations = bookingRepo.findByPassengerId(userId)
            .stream()
            .map(booking -> booking.getRide().getDestination())
            .distinct()
            .limit(5)
            .toList();

        // Get destinations from hosted rides
        List<String> driverDestinations = rideRepo.findByDriverId(userId)
            .stream()
            .map(Ride::getDestination)
            .distinct()
            .limit(5)
            .toList();

        // Combine and get top 5
        return java.util.stream.Stream.concat(passengerDestinations.stream(), driverDestinations.stream())
            .distinct()
            .limit(5)
            .toList();
    }
}

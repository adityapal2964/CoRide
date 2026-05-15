package com.coride.co_ride_backend.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.coride.co_ride_backend.entity.Booking;
import com.coride.co_ride_backend.entity.BookingStatus;

@Repository
public interface BookingRepo extends JpaRepository<Booking, Long> {
    
    @Query("SELECT b FROM Booking b WHERE b.passenger.id = :passengerId")
    List<Booking> findByPassengerId(@Param("passengerId") Long passengerId);
    
    @Query("SELECT b FROM Booking b WHERE b.ride.id = :rideId")
    List<Booking> findByRideId(@Param("rideId") Long rideId);
    
    @Query("SELECT b FROM Booking b WHERE b.ride.id = :rideId AND b.status = :status")
    List<Booking> findByRideIdAndStatus(@Param("rideId") Long rideId, @Param("status") BookingStatus status);
}

package com.coride.co_ride_backend.dto;

import java.util.List;

import com.coride.co_ride_backend.entity.Booking;
import com.coride.co_ride_backend.entity.Ride;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UserActivityDto {
    private Long userId;
    private List<Ride> hostedRides;
    private List<Booking> requestedBookings;
}

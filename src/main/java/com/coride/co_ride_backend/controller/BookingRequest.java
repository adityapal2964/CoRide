package com.coride.co_ride_backend.controller;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class BookingRequest {
    private Long passengerId;
    private Long rideId;
    private int seatsRequested;
}

package com.coride.co_ride_backend.controller;

import com.coride.co_ride_backend.entity.BookingStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
public class BookingResponse {
    private Long bookingId;
    private BookingStatus status;
    private String message;
}

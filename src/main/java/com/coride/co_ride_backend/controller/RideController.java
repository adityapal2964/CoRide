package com.coride.co_ride_backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.coride.co_ride_backend.dto.RideRequest;
import com.coride.co_ride_backend.service.RideService;

import lombok.AllArgsConstructor;

@RestController
@AllArgsConstructor
@RequestMapping("/api/rides")
public class RideController {
    private final RideService rideService;

    @PostMapping
    public ResponseEntity<?> createRide(@RequestBody RideRequest rideRequest) {
        return rideService.createRide(rideRequest);
    }

    @GetMapping
    public ResponseEntity<?> getAllRides() {
        return ResponseEntity.ok(rideService.getAllRides());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRideById(@PathVariable Long id) {
        return rideService.getRideById(id);
    }
}

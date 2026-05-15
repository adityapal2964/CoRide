package com.coride.co_ride_backend.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.locationtech.jts.geom.Point;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "ride")
public class Ride {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "driver_id", nullable = false)
    private User driver;
    
    @Column(nullable = false)
    private String startPoint;

    @Column(nullable = false)
    private String destination;
    
    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point startLocation;
    
    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point endLocation;

    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Column(nullable = false)
    private LocalDateTime startTime;

    @Column(nullable = false)
    private int availableSeats;

    @OneToMany(mappedBy = "ride", fetch = FetchType.EAGER)
    @JsonIgnoreProperties("ride")
    private List<Booking> bookings = new ArrayList<>();
}

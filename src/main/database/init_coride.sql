-- Co-Ride Backend Database Initialization Script
-- PostgreSQL 13+ with PostGIS
-- Created: April 23, 2026

-- ============================================================================
-- PART 1: EXTENSION SETUP
-- ============================================================================

-- Enable PostGIS extension for spatial data support
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- Verify extensions are installed
SELECT PostGIS_version();

-- ============================================================================
-- PART 2: TABLE SCHEMA
-- ============================================================================

-- Drop existing tables (if they exist) to start fresh
-- WARNING: This will delete all data!
DROP TABLE IF EXISTS booking CASCADE;
DROP TABLE IF EXISTS ride CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- TABLE: users
-- Description: Stores user accounts (both drivers and passengers)
-- ============================================================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for faster lookups during login
CREATE INDEX idx_users_email ON users(email);

-- ============================================================================
-- TABLE: ride
-- Description: Stores ride information with driver relationship
-- Notes: Uses geometry(Point, 4326) for spatial coordinates (WGS84)
--        4326 is EPSG code for WGS84 (standard GPS coordinates)
-- ============================================================================
CREATE TABLE ride (
    id BIGSERIAL PRIMARY KEY,
    
    -- Driver relationship
    driver_id BIGINT NOT NULL,
    
    -- Ride location information
    start_point VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    
    -- Spatial coordinates (PostGIS geometry)
    start_location GEOMETRY(Point, 4326),
    end_location GEOMETRY(Point, 4326),
    
    -- Ride timing
    start_time TIMESTAMP NOT NULL,
    
    -- Seat management
    available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign Key Constraint
    CONSTRAINT fk_ride_driver_id 
        FOREIGN KEY (driver_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- INDEXES FOR RIDE TABLE
-- ============================================================================

-- Index on driver_id for faster queries filtering by driver
CREATE INDEX idx_ride_driver_id ON ride(driver_id);

-- Index on start_time for sorting/filtering rides by time
CREATE INDEX idx_ride_start_time ON ride(start_time);

-- Index on available_seats for filtering available rides
CREATE INDEX idx_ride_available_seats ON ride(available_seats);

-- GIST spatial indexes for geographic queries
-- These enable efficient spatial searches like "find rides near location X"
CREATE INDEX idx_ride_start_location_gist 
    ON ride USING GIST(start_location);

CREATE INDEX idx_ride_end_location_gist 
    ON ride USING GIST(end_location);

-- ============================================================================
-- TABLE: booking
-- Description: Stores ride requests with status tracking
-- Notes: Links passengers to rides with booking lifecycle
-- ============================================================================
CREATE TABLE booking (
    id BIGSERIAL PRIMARY KEY,
    
    -- Relationships
    passenger_id BIGINT NOT NULL,
    ride_id BIGINT NOT NULL,
    
    -- Booking status (PENDING, ACCEPTED, REJECTED, COMPLETED)
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    
    -- Timestamps
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Seat request
    seats_requested INTEGER NOT NULL CHECK (seats_requested > 0),
    
    -- Foreign Key Constraints
    CONSTRAINT fk_booking_passenger_id 
        FOREIGN KEY (passenger_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    CONSTRAINT fk_booking_ride_id 
        FOREIGN KEY (ride_id) 
        REFERENCES ride(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraint to ensure valid booking status
    CONSTRAINT check_booking_status 
        CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED'))
);

-- ============================================================================
-- INDEXES FOR BOOKING TABLE
-- ============================================================================

-- Indexes for filtering bookings by passenger
CREATE INDEX idx_booking_passenger_id ON booking(passenger_id);

-- Indexes for filtering bookings by ride
CREATE INDEX idx_booking_ride_id ON booking(ride_id);

-- Composite index for finding pending bookings for a ride
CREATE INDEX idx_booking_ride_status 
    ON booking(ride_id, status);

-- Index on status for status-based queries
CREATE INDEX idx_booking_status ON booking(status);

-- Index on requested_at for chronological queries
CREATE INDEX idx_booking_requested_at ON booking(requested_at);

-- ============================================================================
-- PART 3: VIEWS (Optional but useful)
-- ============================================================================

-- View: Active Rides (with available seats)
CREATE OR REPLACE VIEW v_active_rides AS
SELECT 
    r.id,
    r.start_point,
    r.destination,
    r.start_time,
    r.available_seats,
    u.name AS driver_name,
    u.email AS driver_email,
    r.start_location,
    r.end_location
FROM ride r
JOIN users u ON r.driver_id = u.id
WHERE r.start_time > CURRENT_TIMESTAMP
    AND r.available_seats > 0
ORDER BY r.start_time ASC;

-- View: Booking Statistics
CREATE OR REPLACE VIEW v_booking_stats AS
SELECT 
    COUNT(*) AS total_bookings,
    SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) AS pending_bookings,
    SUM(CASE WHEN status = 'ACCEPTED' THEN 1 ELSE 0 END) AS accepted_bookings,
    SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) AS rejected_bookings,
    SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_bookings
FROM booking;

-- ============================================================================
-- PART 4: SEED DATA
-- ============================================================================

-- ============================================================================
-- SECTION 4.1: NIET USERS
-- Description: Sample users with @niet.co.in email addresses
-- NIET Greater Noida Location: 77.4912, 28.4633
-- ============================================================================

-- User 1: Rajesh Kumar (Driver)
INSERT INTO users (name, email, password, created_at, updated_at)
VALUES (
    'Rajesh Kumar',
    'rajesh@niet.co.in',
    'hashed_password_123',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- User 2: Aditya Singh (Passenger)
INSERT INTO users (name, email, password, created_at, updated_at)
VALUES (
    'Aditya Singh',
    'aditya@niet.co.in',
    'hashed_password_456',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- User 3: Priya Sharma (Driver)
INSERT INTO users (name, email, password, created_at, updated_at)
VALUES (
    'Priya Sharma',
    'priya@niet.co.in',
    'hashed_password_789',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- User 4: Vikram Patel (Passenger)
INSERT INTO users (name, email, password, created_at, updated_at)
VALUES (
    'Vikram Patel',
    'vikram@niet.co.in',
    'hashed_password_012',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 4.2: SAMPLE RIDES
-- Description: NIET campus rides with actual coordinates
-- Reference Location: NIET Greater Noida Main Gate: 77.4912, 28.4633
-- ============================================================================

-- Ride 1: Main Gate to Library
-- Driver: Rajesh Kumar (id=1)
-- Start: NIET Main Gate (77.4912, 28.4633)
-- End: NIET Library (77.4905, 28.4628)
INSERT INTO ride (
    driver_id,
    start_point,
    destination,
    start_location,
    end_location,
    start_time,
    available_seats,
    created_at,
    updated_at
)
VALUES (
    1,
    'NIET Main Gate',
    'NIET Library',
    ST_GeomFromText('POINT(77.4912 28.4633)', 4326),
    ST_GeomFromText('POINT(77.4905 28.4628)', 4326),
    CURRENT_TIMESTAMP + INTERVAL '2 hours',
    4,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Ride 2: Library to Sports Complex
-- Driver: Priya Sharma (id=3)
-- Start: NIET Library (77.4905, 28.4628)
-- End: NIET Sports Complex (77.4918, 28.4620)
INSERT INTO ride (
    driver_id,
    start_point,
    destination,
    start_location,
    end_location,
    start_time,
    available_seats,
    created_at,
    updated_at
)
VALUES (
    3,
    'NIET Library',
    'NIET Sports Complex',
    ST_GeomFromText('POINT(77.4905 28.4628)', 4326),
    ST_GeomFromText('POINT(77.4918 28.4620)', 4326),
    CURRENT_TIMESTAMP + INTERVAL '3 hours',
    3,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Ride 3: Main Gate to Airport (Longer Journey)
-- Driver: Rajesh Kumar (id=1)
-- Start: NIET Main Gate (77.4912, 28.4633)
-- End: Indira Gandhi International Airport (77.1070, 28.5630)
INSERT INTO ride (
    driver_id,
    start_point,
    destination,
    start_location,
    end_location,
    start_time,
    available_seats,
    created_at,
    updated_at
)
VALUES (
    1,
    'NIET Main Gate',
    'IGI Airport Terminal 3',
    ST_GeomFromText('POINT(77.4912 28.4633)', 4326),
    ST_GeomFromText('POINT(77.1070 28.5630)', 4326),
    CURRENT_TIMESTAMP + INTERVAL '4 hours',
    2,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Ride 4: Main Gate to Delhi Metro Station
-- Driver: Priya Sharma (id=3)
-- Start: NIET Main Gate (77.4912, 28.4633)
-- End: Noida City Center Metro (77.3763, 28.5826)
INSERT INTO ride (
    driver_id,
    start_point,
    destination,
    start_location,
    end_location,
    start_time,
    available_seats,
    created_at,
    updated_at
)
VALUES (
    3,
    'NIET Main Gate',
    'Noida City Center Metro',
    ST_GeomFromText('POINT(77.4912 28.4633)', 4326),
    ST_GeomFromText('POINT(77.3763 28.5826)', 4326),
    CURRENT_TIMESTAMP + INTERVAL '5 hours',
    5,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- ============================================================================
-- SECTION 4.3: SAMPLE BOOKINGS
-- Description: Sample ride requests with different statuses
-- ============================================================================

-- Booking 1: Aditya (Passenger) requests Rajesh's Main Gate → Library ride (PENDING)
INSERT INTO booking (
    passenger_id,
    ride_id,
    status,
    requested_at,
    seats_requested,
    updated_at
)
VALUES (
    2,
    1,
    'PENDING',
    CURRENT_TIMESTAMP - INTERVAL '30 minutes',
    2,
    CURRENT_TIMESTAMP
);

-- Booking 2: Vikram (Passenger) requests Priya's Library → Sports Complex ride (ACCEPTED)
INSERT INTO booking (
    passenger_id,
    ride_id,
    status,
    requested_at,
    seats_requested,
    updated_at
)
VALUES (
    4,
    2,
    'ACCEPTED',
    CURRENT_TIMESTAMP - INTERVAL '1 hour',
    1,
    CURRENT_TIMESTAMP
);

-- Booking 3: Aditya (Passenger) requests Rajesh's Airport ride (REJECTED)
INSERT INTO booking (
    passenger_id,
    ride_id,
    status,
    requested_at,
    seats_requested,
    updated_at
)
VALUES (
    2,
    3,
    'REJECTED',
    CURRENT_TIMESTAMP - INTERVAL '2 hours',
    2,
    CURRENT_TIMESTAMP
);

-- Booking 4: Vikram (Passenger) requests Priya's Metro ride (COMPLETED)
INSERT INTO booking (
    passenger_id,
    ride_id,
    status,
    requested_at,
    seats_requested,
    updated_at
)
VALUES (
    4,
    4,
    'COMPLETED',
    CURRENT_TIMESTAMP - INTERVAL '3 hours',
    1,
    CURRENT_TIMESTAMP
);

-- ============================================================================
-- PART 5: VERIFICATION QUERIES
-- ============================================================================

-- Verify users were created
SELECT * FROM users;

-- Verify rides were created with spatial data
SELECT 
    r.id,
    r.driver_id,
    u.name AS driver_name,
    r.start_point,
    r.destination,
    ST_AsText(r.start_location) AS start_coords,
    ST_AsText(r.end_location) AS end_coords,
    r.available_seats,
    r.start_time
FROM ride r
JOIN users u ON r.driver_id = u.id;

-- Verify bookings were created
SELECT 
    b.id,
    b.passenger_id,
    u.name AS passenger_name,
    b.ride_id,
    b.status,
    b.seats_requested,
    b.requested_at
FROM booking b
JOIN users u ON b.passenger_id = u.id;

-- View active rides
SELECT * FROM v_active_rides;

-- View booking statistics
SELECT * FROM v_booking_stats;

-- ============================================================================
-- PART 6: SPATIAL QUERY EXAMPLES
-- ============================================================================

-- Find rides starting near NIET Main Gate (within 1km)
-- Using ST_DWithin for distance-based search
SELECT 
    r.id,
    r.start_point,
    r.destination,
    u.name AS driver_name,
    ST_Distance(
        r.start_location, 
        ST_GeomFromText('POINT(77.4912 28.4633)', 4326)
    ) * 111000 AS distance_meters
FROM ride r
JOIN users u ON r.driver_id = u.id
WHERE ST_DWithin(
    r.start_location,
    ST_GeomFromText('POINT(77.4912 28.4633)', 4326),
    0.009  -- ~1km in decimal degrees
)
ORDER BY distance_meters ASC;

-- ============================================================================
-- PART 7: HELPFUL ADMIN QUERIES
-- ============================================================================

-- Get count of rides per driver
SELECT 
    u.name,
    u.email,
    COUNT(r.id) AS ride_count,
    SUM(r.available_seats) AS total_available_seats
FROM users u
LEFT JOIN ride r ON u.id = r.driver_id
GROUP BY u.id, u.name, u.email
ORDER BY ride_count DESC;

-- Get count of bookings per passenger
SELECT 
    u.name,
    u.email,
    COUNT(b.id) AS booking_count,
    SUM(CASE WHEN b.status = 'COMPLETED' THEN 1 ELSE 0 END) AS completed_bookings
FROM users u
LEFT JOIN booking b ON u.id = b.passenger_id
GROUP BY u.id, u.name, u.email
ORDER BY booking_count DESC;

-- Get rides with pending bookings
SELECT 
    r.id,
    r.start_point,
    r.destination,
    u.name AS driver_name,
    COUNT(b.id) AS pending_count
FROM ride r
JOIN users u ON r.driver_id = u.id
LEFT JOIN booking b ON r.id = b.ride_id AND b.status = 'PENDING'
GROUP BY r.id, r.driver_id, u.id, u.name
HAVING COUNT(b.id) > 0;

-- ============================================================================
-- PART 8: CLEANUP & RESET (Use with caution!)
-- ============================================================================

-- Reset sequences to start from 1 (for fresh data)
-- Uncomment only if you want to reset IDs
/*
ALTER SEQUENCE booking_id_seq RESTART WITH 1;
ALTER SEQUENCE ride_id_seq RESTART WITH 1;
ALTER SEQUENCE users_id_seq RESTART WITH 1;
*/

-- ============================================================================
-- END OF INITIALIZATION SCRIPT
-- ============================================================================
-- 
-- Summary:
--   ✅ PostGIS extensions installed
--   ✅ Tables created with proper constraints
--   ✅ Foreign keys configured for referential integrity
--   ✅ Spatial indexes created for geographic queries
--   ✅ 4 NIET users inserted
--   ✅ 4 sample rides created with spatial coordinates
--   ✅ 4 sample bookings with different statuses
--   ✅ Views created for reporting
--   ✅ Verification queries provided
--
-- To run this script:
--   psql -U your_username -d coride -f init_coride.sql
--
-- Or in pgAdmin:
--   1. Create database "coride"
--   2. Open Query Tool
--   3. Open this file and execute
--
-- Generated: April 23, 2026
-- Version: 1.0
-- Status: ✅ COMPLETE & READY TO USE
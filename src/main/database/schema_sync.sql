-- ============================================================================
-- Co-Ride Database Schema Synchronization Script
-- For manual table creation if Hibernate DDL-auto fails
-- PostgreSQL 13+ with PostGIS
-- ============================================================================
-- Run this script if you get "relation users does not exist" error
-- Command: psql -U aditya2 -d coride -f schema_sync.sql
-- ============================================================================

-- Step 1: Ensure PostGIS is enabled
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;

-- Verify PostGIS installation
SELECT PostGIS_version();

-- ============================================================================
-- Drop existing tables if they exist (CAREFUL: This deletes all data!)
-- ============================================================================
DROP TABLE IF EXISTS booking CASCADE;
DROP TABLE IF EXISTS ride CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- TABLE: users
-- Purpose: Store user accounts (both drivers and passengers)
-- Columns: id (PK), name, email (unique), password
-- ============================================================================
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL
);

-- Index on email for faster lookups
CREATE INDEX idx_users_email ON users(email);

-- ============================================================================
-- TABLE: ride
-- Purpose: Store ride offerings with spatial coordinates
-- Columns: id (PK), driver_id (FK), start_point, destination, 
--          start_location (geometry), end_location (geometry),
--          start_time, available_seats
-- ============================================================================
CREATE TABLE ride (
    id BIGSERIAL PRIMARY KEY,
    driver_id BIGINT NOT NULL,
    start_point VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    start_location GEOMETRY(Point, 4326),
    end_location GEOMETRY(Point, 4326),
    start_time TIMESTAMP NOT NULL,
    available_seats INTEGER NOT NULL CHECK (available_seats >= 0),
    
    CONSTRAINT fk_ride_driver_id 
        FOREIGN KEY (driver_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes on ride table for performance
CREATE INDEX idx_ride_driver_id ON ride(driver_id);
CREATE INDEX idx_ride_start_time ON ride(start_time);
CREATE INDEX idx_ride_available_seats ON ride(available_seats);

-- GIST spatial indexes for geographic queries
CREATE INDEX idx_ride_start_location_gist 
    ON ride USING GIST(start_location);

CREATE INDEX idx_ride_end_location_gist 
    ON ride USING GIST(end_location);

-- ============================================================================
-- TABLE: booking
-- Purpose: Store ride requests/bookings with status tracking
-- Columns: id (PK), passenger_id (FK), ride_id (FK), status (enum),
--          requested_at (timestamp), seats_requested
-- Status Values: PENDING, ACCEPTED, REJECTED, COMPLETED
-- ============================================================================
CREATE TABLE booking (
    id BIGSERIAL PRIMARY KEY,
    passenger_id BIGINT NOT NULL,
    ride_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    seats_requested INTEGER NOT NULL CHECK (seats_requested > 0),
    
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
    
    CONSTRAINT check_booking_status 
        CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED'))
);

-- Indexes on booking table for performance
CREATE INDEX idx_booking_passenger_id ON booking(passenger_id);
CREATE INDEX idx_booking_ride_id ON booking(ride_id);
CREATE INDEX idx_booking_ride_status ON booking(ride_id, status);
CREATE INDEX idx_booking_status ON booking(status);
CREATE INDEX idx_booking_requested_at ON booking(requested_at);

-- ============================================================================
-- VERIFICATION QUERIES
-- ============================================================================

-- List all tables
\dt

-- Show users table structure
\d users

-- Show ride table structure with spatial info
\d ride

-- Show booking table structure
\d booking

-- Verify spatial indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename IN ('ride', 'booking', 'users')
ORDER BY tablename, indexname;

-- Verify foreign keys
SELECT constraint_name, table_name, column_name, foreign_table_name 
FROM information_schema.key_column_usage 
WHERE table_name IN ('ride', 'booking')
ORDER BY table_name, constraint_name;

-- Count records in each table
SELECT 'users' AS table_name, COUNT(*) FROM users
UNION ALL
SELECT 'ride', COUNT(*) FROM ride
UNION ALL
SELECT 'booking', COUNT(*) FROM booking;

-- ============================================================================
-- CLEANUP & RESET (Optional)
-- ============================================================================

-- Reset sequences to start from 1 (for fresh data)
-- ALTER SEQUENCE users_id_seq RESTART WITH 1;
-- ALTER SEQUENCE ride_id_seq RESTART WITH 1;
-- ALTER SEQUENCE booking_id_seq RESTART WITH 1;

-- ============================================================================
-- END OF SCHEMA SYNCHRONIZATION SCRIPT
-- ============================================================================

package com.coride.co_ride_backend.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.coride.co_ride_backend.entity.Ride;

@Repository
public interface RideRepo extends JpaRepository<Ride, Long> {

	@Query("SELECT r FROM Ride r WHERE r.driver.id = :driverId")
	List<Ride> findByDriverId(@Param("driverId") Long driverId);
}

package com.coride.co_ride_backend.repo;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.coride.co_ride_backend.entity.User;

@Repository
public interface UserRepo extends JpaRepository<User, Long> {
    
    @Query("SELECT u FROM User u WHERE u.email = :email")
    public User findByEmail(String email);
}

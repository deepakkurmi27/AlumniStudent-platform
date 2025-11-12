package com.example.Backend.repository;

import com.example.Backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Optional<User> findByRollnumber(String rollnumber);
    List<User> findByNameContainingIgnoreCase(String name);

    List<User> findByIsApproved(boolean b);

    @Query("SELECT u FROM User u LEFT JOIN FETCH u.experiences WHERE u.rollnumber = :rollnumber")
    Optional<User> findByRollnumberWithExperiences(@Param("rollnumber") String rollnumber);
}

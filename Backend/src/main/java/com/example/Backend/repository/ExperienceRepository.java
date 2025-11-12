// In: com.example.Backend.repository.ExperienceRepository.java
package com.example.Backend.repository;

import com.example.Backend.model.Experience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExperienceRepository extends JpaRepository<Experience, Long> {
    // We can add custom queries here later if needed
}
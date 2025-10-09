package com.example.Backend.repository;

import com.example.Backend.model.Guidance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GuidanceRepository extends JpaRepository<Guidance, Long> {
    List<Guidance> findByIsApproved(boolean b);
}


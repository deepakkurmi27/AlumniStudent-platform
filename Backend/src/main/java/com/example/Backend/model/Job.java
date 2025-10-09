package com.example.Backend.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String title;
    private String company;
    private String location;
    private String salary;
    private String description;
    private String link;

    private String postedBy;
    private String posterRollNumber;
    private LocalDateTime postedAt;

    // ⭐ NEW: Approval status, defaults to false (PENDING)
    private boolean isApproved = false;
}
package com.example.Backend.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class Guidance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String content;
    private String postedBy;
    private LocalDateTime postedAt;
    private String posterRollNumber;
    // ⭐ NEW: Approval status, defaults to false (PENDING)
    private boolean isApproved = false;

    @PrePersist
    protected void onCreate() {
        postedAt = LocalDateTime.now();
    }

}
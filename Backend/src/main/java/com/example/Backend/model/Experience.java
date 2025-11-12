package com.example.Backend.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@Entity
@Data
@Table(name = "experiences")
public class Experience {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String company;

    @Column(nullable = false)
    private String role; // e.g., "Software Engineer"

    private String duration; // e.g., "2023-Present" or "6 months"

    @Column(columnDefinition = "TEXT") // Allows for a longer description
    private String description;

    // --- This is the link back to the User ---
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonBackReference // Prevents infinite loops in JSON serialization
    @ToString.Exclude // Prevents infinite loops in Lombok's toString
    @EqualsAndHashCode.Exclude // Prevents infinite loops in Lombok's equals/hashCode
    private User user;
}
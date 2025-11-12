package com.example.Backend.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

import java.util.HashSet;
import java.util.Set;

@Entity
@Data
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String rollnumber;

    @Column(nullable = false)
    private String branch;

    @Column(nullable = false)
    private String graduationYear;

    private String role = "user";
    private boolean isApproved = false;

    // --- NEW: Field for Skills ---
    // This stores the skills as a single text string
    // e.g., "Java, React, Spring Boot"
    @Column(columnDefinition = "TEXT")
    private String skills;

    // --- Relationship to Experiences ---
    @OneToMany(
            mappedBy = "user",
            cascade = CascadeType.ALL,
            fetch = FetchType.LAZY,
            orphanRemoval = true
    )
    @JsonManagedReference
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    private Set<Experience> experiences = new HashSet<>();
}
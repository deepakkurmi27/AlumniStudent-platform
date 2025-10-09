package com.example.Backend.model;

import jakarta.persistence.*;
import lombok.Data;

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

    // ⭐ NEW: Role field, default to 'user' for new signups
    private String role = "user";
    private boolean isApproved = false;
}
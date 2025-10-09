// src/main/java/com/example/Backend/dto/PendingPostDto.java

package com.example.Backend.dto;

import lombok.Getter;
import lombok.Setter;

// Simple DTO to send a unified list of pending items to the frontend
@Getter
@Setter
public class PendingPostDto {
    private Long id;
    private String title;
    private String authorOrCompany;
    private String type; // e.g., "Job", "Guidance", "User"
    private String description;

    // ⭐ NEW FIELDS FOR AUTHENTICITY CHECK (Primarily used for 'User' type)
    private String rollnumber;
    private String branch;
    private String graduationYear;

    // Updated Constructor (Using all fields)
    public PendingPostDto(Long id, String title, String authorOrCompany, String type, String description,
                          String rollnumber, String branch, String graduationYear) {
        this.id = id;
        this.title = title;
        this.authorOrCompany = authorOrCompany;
        this.type = type;
        this.description = description;
        this.rollnumber = rollnumber;
        this.branch = branch;
        this.graduationYear = graduationYear;
    }

    // Original Constructor (Kept for compatibility with Jobs/Guidance mapping)
    public PendingPostDto(Long id, String title, String authorOrCompany, String type, String description) {
        this(id, title, authorOrCompany, type, description, null, null, null);
    }
}
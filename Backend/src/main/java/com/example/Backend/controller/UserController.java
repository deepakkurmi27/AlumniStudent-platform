package com.example.Backend.controller;

import com.example.Backend.model.Experience; // Import Experience
import com.example.Backend.model.User;
import com.example.Backend.repository.ExperienceRepository; // Import ExperienceRepository
import com.example.Backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException; // Import EntityNotFoundException
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api") // Set a base path for the API
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExperienceRepository experienceRepository;

    // --- ENDPOINT 1: User Directory List (for People.jsx) ---
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // --- ENDPOINT 2: Fetch Current User Profile ---
    @GetMapping("/profile")
    public ResponseEntity<User> getUserProfile(
            @RequestHeader(value = "X-Rollnumber", required = false) Optional<String> rollnumberHeader
    ) {
        if (rollnumberHeader.isEmpty() || rollnumberHeader.get().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String rollnumber = rollnumberHeader.get();

        // Use the new method to get the user AND their experiences
        return userRepository.findByRollnumberWithExperiences(rollnumber)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    // --- ENDPOINT 3: Update/Create Current User Profile ---
    // --- MODIFIED ---
    // This endpoint now updates user details AND skills.
    @PutMapping("/profile")
    public ResponseEntity<User> updateUserProfile(
            @RequestHeader(value = "X-Rollnumber", required = false) Optional<String> rollnumberHeader,
            @RequestBody User formUser
    ) {
        if (rollnumberHeader.isEmpty() || rollnumberHeader.get().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String rollnumber = rollnumberHeader.get();
        Optional<User> userOptional = userRepository.findByRollnumber(rollnumber);

        if (userOptional.isPresent()) {
            // SCENARIO 1: User exists (UPDATE LOGIC)
            User existingUser = userOptional.get();
            existingUser.setName(formUser.getName());
            existingUser.setBranch(formUser.getBranch());
            existingUser.setGraduationYear(formUser.getGraduationYear());

            // --- THIS IS THE NEW LINE ---
            existingUser.setSkills(formUser.getSkills()); // Update the skills field

            User savedUser = userRepository.save(existingUser);
            return ResponseEntity.ok(savedUser);

        } else {
            // SCENARIO 2: User does NOT exist (CREATE)
            if (formUser.getEmail() == null || formUser.getEmail().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
            }
            User newUser = new User();
            newUser.setRollnumber(rollnumber);
            newUser.setName(formUser.getName());
            newUser.setEmail(formUser.getEmail());
            newUser.setBranch(formUser.getBranch());
            newUser.setGraduationYear(formUser.getGraduationYear());

            // --- THIS IS THE NEW LINE ---
            newUser.setSkills(formUser.getSkills()); // Set skills on creation

            newUser.setRole("user"); // Default role
            newUser.setPassword("DEFAULT_PASSWORD_PLEASE_HASH"); // Set a temp password

            User createdUser = userRepository.save(newUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
        }
    }

    // --- ENDPOINT 4: Add an Experience ---
    @PostMapping("/experience")
    public ResponseEntity<Experience> addExperience(
            @RequestHeader(value = "X-Rollnumber", required = false) Optional<String> rollnumberHeader,
            @RequestBody Experience newExperience
    ) {
        if (rollnumberHeader.isEmpty() || rollnumberHeader.get().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String rollnumber = rollnumberHeader.get();

        // 1. Find the user who this experience belongs to
        Optional<User> userOptional = userRepository.findByRollnumber(rollnumber);
        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build(); // User not found
        }
        User user = userOptional.get();

        // 2. Link the experience to the user
        newExperience.setUser(user);

        // 3. Save the new experience
        Experience savedExperience = experienceRepository.save(newExperience);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedExperience);
    }

    // --- ENDPOINT 5: Delete an Experience ---
    @DeleteMapping("/experience/{experienceId}")
    public ResponseEntity<Void> deleteExperience(
            @RequestHeader(value = "X-Rollnumber", required = false) Optional<String> rollnumberHeader,
            @PathVariable Long experienceId
    ) {
        if (rollnumberHeader.isEmpty() || rollnumberHeader.get().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        String rollnumber = rollnumberHeader.get();

        // 1. Find the experience entry
        Optional<Experience> expOptional = experienceRepository.findById(experienceId);
        if (expOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build(); // Experience not found
        }
        Experience experience = expOptional.get();

        // 2. SECURITY CHECK: Make sure the user deleting it is the one who owns it
        if (!experience.getUser().getRollnumber().equals(rollnumber)) {
            // User is trying to delete someone else's experience
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        // 3. Delete the experience
        experienceRepository.delete(experience);
        return ResponseEntity.noContent().build(); // 204 No Content
    }
}
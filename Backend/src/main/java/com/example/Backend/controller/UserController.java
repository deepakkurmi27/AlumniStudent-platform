package com.example.Backend.controller;

import com.example.Backend.model.User;
import com.example.Backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping
@CrossOrigin(origins = "*") // Allow all origins for development
public class UserController {

    @Autowired
    private UserRepository userRepository;

    // --- ENDPOINT 1: User Directory List (for People.jsx) ---
    @GetMapping("/api/users")
    public List<User> getAllUsers() {
        // Returns the full list of users dynamically.
        return userRepository.findAll();
    }

    // --- ENDPOINT 2: Fetch Current User Profile (Dynamic by Roll Number) ---
    @GetMapping("/api/profile")
    public ResponseEntity<User> getUserProfile(
            // Use Optional to handle cases where the header is missing or empty
            @RequestHeader(value = "X-Rollnumber", required = false) Optional<String> rollnumberHeader
    ) {
        // Check if identity is provided
        if (rollnumberHeader.isEmpty() || rollnumberHeader.get().trim().isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        String rollnumber = rollnumberHeader.get();

        // Return 200 OK if found, or 404 NOT FOUND if not found (triggers frontend setup)
        return userRepository.findByRollnumber(rollnumber)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    // --- ENDPOINT 3: Update/Create Current User Profile (Dynamic by Roll Number) ---
    @PutMapping("/api/profile")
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

            // Only update fields editable by the frontend form
            existingUser.setName(formUser.getName());
            existingUser.setBranch(formUser.getBranch());
            existingUser.setGraduationYear(formUser.getGraduationYear());

            // ⭐ CRITICAL: Ensure the 'role' is NOT overwritten by the user form data.
            // The existingUser already holds the correct role ('user' or 'admin').
            // We do NOT call existingUser.setRole(formUser.getRole());

            User savedUser = userRepository.save(existingUser);
            // Returns 200 OK
            return ResponseEntity.ok(savedUser);

        } else {
            // SCENARIO 2: User does NOT exist (CREATE/REGISTER LOGIC - Should ideally be handled by AuthController)

            // Basic validation for creation fields required by User.java
            if (formUser.getEmail() == null || formUser.getEmail().isEmpty() || formUser.getName() == null || formUser.getName().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
            }

            User newUser = new User();
            // Identity comes dynamically from the header
            newUser.setRollnumber(rollnumber);

            // Set required fields from the frontend form data
            newUser.setName(formUser.getName());
            newUser.setEmail(formUser.getEmail());
            newUser.setBranch(formUser.getBranch());
            newUser.setGraduationYear(formUser.getGraduationYear());

            // ⭐ Set the default role to 'user'
            newUser.setRole("user");

            // MOCK PASSWORD: Required by User.java constraints
            newUser.setPassword("DYNAMIC_INITIAL_SETUP_HASH");

            User createdUser = userRepository.save(newUser);
            // Returns 201 Created
            return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
        }
    }
}
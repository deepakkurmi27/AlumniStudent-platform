// AuthController.java

package com.example.Backend.controller;

import com.example.Backend.model.User;
import com.example.Backend.repository.UserRepository; // Needed for specific pending check
import com.example.Backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder; // Assuming you need this for the specific pending check

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserService userService;

    // Added for specific pending check in login
    @Autowired
    private UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @PostMapping("/signup")
    public Map<String, Object> signup(@RequestBody User user) {
        Map<String, Object> response = new HashMap<>();
        try {
            userService.signup(user);
            response.put("success", true);
            // ⭐ MODIFIED MESSAGE: Inform the user about the admin review process
            response.put("message", "Signup successful. Your account is awaiting admin approval to log in.");
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", e.getMessage() != null ? e.getMessage() : "Signup failed");
        }
        return response;
    }

    // ⭐ MODIFIED: Check for approval status before sending success response
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        Map<String, Object> response = new HashMap<>();
        User user = userService.login(email, password);

        if (user != null) {
            // Login successful AND user is approved
            response.put("success", true);
            response.put("message", "Login successful");

            Map<String, Object> userData = new HashMap<>();
            userData.put("id", user.getId());
            userData.put("name", user.getName());
            userData.put("email", user.getEmail());
            userData.put("rollnumber", user.getRollnumber());
            userData.put("branch", user.getBranch());
            userData.put("graduationYear", user.getGraduationYear());
            userData.put("role", user.getRole());

            response.put("user", userData);
        } else {
            // Check if the user exists but is pending approval
            Optional<User> existingUserOpt = userRepository.findByEmail(email);

            if (existingUserOpt.isPresent()) {
                User existingUser = existingUserOpt.get();
                // Check if password matches AND user is NOT approved
                if (passwordEncoder.matches(password, existingUser.getPassword()) && !existingUser.isApproved()) {
                    response.put("success", false);
                    response.put("message", "Account pending approval from administrator.");
                    return response;
                }
            }

            // Default failure message
            response.put("success", false);
            response.put("message", "Invalid credentials.");
        }
        return response;
    }
}
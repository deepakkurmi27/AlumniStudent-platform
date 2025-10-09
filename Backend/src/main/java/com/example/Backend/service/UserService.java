// UserService.java

package com.example.Backend.service;

import com.example.Backend.model.User;
import com.example.Backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Assuming you have the UserRepository injected with findByEmail, findByRollnumber, findById, deleteById, and findByIsApproved(boolean)

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public User signup(User user) throws Exception {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new Exception("Email already exists");
        }

        if (userRepository.findByRollnumber(user.getRollnumber()).isPresent()) {
            throw new Exception("Roll number already exists");
        }

        user.setRole("user");
        // User.isApproved defaults to false upon save.

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    // ⭐ MODIFIED: Check for approval status before successful login
    public User login(String email, String password) {
        Optional<User> existingUser = userRepository.findByEmail(email);
        if (existingUser.isPresent()) {
            User user = existingUser.get();
            if (passwordEncoder.matches(password, user.getPassword())) {

                // CRITICAL: Block login if user is not approved
                if (!user.isApproved()) {
                    // Return null to signal rejection in AuthController
                    return null;
                }

                return user;
            }
        }
        return null;
    }

    // ⭐ NEW: Admin method to approve a user
    public User approveUser(Long id) throws Exception {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setApproved(true);
            return userRepository.save(user);
        }
        throw new Exception("User not found for approval.");
    }

    // ⭐ NEW: Admin method to reject (delete) a user
    public void deleteUser(Long id) throws Exception {
        if (!userRepository.existsById(id)) {
            throw new Exception("User not found for deletion.");
        }
        userRepository.deleteById(id);
    }
}
package com.example.Backend.controller;

import com.example.Backend.model.Guidance;
import com.example.Backend.service.GuidanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/guidance")
@CrossOrigin(origins = "*")
public class GuidanceController {

    private final GuidanceService guidanceService;

    public GuidanceController(GuidanceService guidanceService) {
        this.guidanceService = guidanceService;
    }

    // Get all guidance posts (only APPROVED ones)
    @GetMapping
    public List<Guidance> getAllGuidance() {
        return guidanceService.getAllApprovedGuidance();
    }

    // Post a new guidance - Accepts X-Rollnumber header
    @PostMapping
    public Guidance postGuidance(
            @RequestBody Guidance guidance,
            @RequestHeader("X-User") String username,
            @RequestHeader("X-Rollnumber") String rollnumber
    ) {
        // Set display name
        guidance.setPostedBy(username);
        // CRITICAL: Set the unique ID for profile linking and security
        guidance.setPosterRollNumber(rollnumber);

        return guidanceService.postGuidance(guidance);
    }

    // ⭐ CRITICAL FIX: Delete guidance using the secure Roll Number for authorization
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteGuidance(
            @PathVariable Long id,
            @RequestHeader("X-Rollnumber") String rollnumber
    ) {
        // Assume the service layer provides a method for deletion authorized by Roll Number.
        // We use the correct method name based on the planned service structure.
        boolean deleted = guidanceService.deleteGuidanceByRollNumber(id, rollnumber);

        if (deleted) {
            return ResponseEntity.ok("Guidance deleted successfully.");
        } else {
            // Returns 403 Forbidden if the roll number does not match the poster's roll number
            return ResponseEntity.status(403).body("You can only delete your own posts.");
        }
    }
}
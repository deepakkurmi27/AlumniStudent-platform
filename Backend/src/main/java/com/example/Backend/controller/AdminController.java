// AdminController.java

package com.example.Backend.controller;

import com.example.Backend.dto.PendingPostDto;
import com.example.Backend.model.Job;
import com.example.Backend.model.Guidance;
import com.example.Backend.model.User;
import com.example.Backend.repository.JobRepository;
import com.example.Backend.repository.GuidanceRepository;
import com.example.Backend.repository.UserRepository;
import com.example.Backend.service.GuidanceService;
import com.example.Backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private JobRepository jobRepository;
    @Autowired
    private GuidanceRepository guidanceRepository;
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GuidanceService guidanceService;
    @Autowired
    private UserService userService;

    // ⭐ MODIFIED: Endpoint fetches ALL pending items (Content + Users) with detailed user info
    @GetMapping("/pending-posts")
    public ResponseEntity<List<PendingPostDto>> getPendingPosts() {
        List<Job> pendingJobs = jobRepository.findByIsApproved(false);
        List<Guidance> pendingGuidance = guidanceRepository.findByIsApproved(false);
        List<User> pendingUsers = userRepository.findByIsApproved(false);

        List<PendingPostDto> pendingPosts = new ArrayList<>();

        // Map Jobs (Uses compatible constructor)
        pendingPosts.addAll(pendingJobs.stream()
                .map(job -> new PendingPostDto(
                        job.getId(),
                        job.getTitle(),
                        job.getCompany(),
                        "Job",
                        job.getDescription()
                ))
                .collect(Collectors.toList()));

        // Map Guidance (Uses compatible constructor)
        pendingPosts.addAll(pendingGuidance.stream()
                .map(guidance -> new PendingPostDto(
                        guidance.getId(),
                        guidance.getTitle(),
                        guidance.getPostedBy(),
                        "Guidance",
                        guidance.getContent()
                ))
                .collect(Collectors.toList()));

        // ⭐ CRITICAL MODIFICATION: Map Users using the new constructor to include all authenticity details
        pendingPosts.addAll(pendingUsers.stream()
                .map(user -> new PendingPostDto(
                        user.getId(),
                        user.getName(), // Title field (User's Name)
                        user.getRollnumber(), // AuthorOrCompany field (Roll No)
                        "User",
                        user.getEmail(), // Description field (Email)
                        // Pass authentication fields for display:
                        user.getRollnumber(),
                        user.getBranch(),
                        user.getGraduationYear()
                ))
                .collect(Collectors.toList()));

        return ResponseEntity.ok(pendingPosts);
    }

    // ... (approve/reject methods remain the same as they use the ID and Type)
    @PutMapping("/approve/{type}/{id}")
    public ResponseEntity<String> approvePost(@PathVariable String type, @PathVariable Long id) {
        try {
            if ("job".equalsIgnoreCase(type)) {
                Optional<Job> jobOpt = jobRepository.findById(id);
                if (jobOpt.isPresent()) {
                    Job job = jobOpt.get();
                    job.setApproved(true);
                    jobRepository.save(job);
                    return ResponseEntity.ok("Job approved.");
                } else { throw new Exception("Job post not found."); }
            } else if ("guidance".equalsIgnoreCase(type)) {
                guidanceService.approvePost(id);
                return ResponseEntity.ok("Guidance approved.");
            } else if ("user".equalsIgnoreCase(type)) {
                userService.approveUser(id);
                return ResponseEntity.ok("User approved successfully.");
            } else {
                return ResponseEntity.badRequest().body("Invalid post type.");
            }
        } catch (Exception e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Approval failed.");
        }
    }

    @DeleteMapping("/reject/{type}/{id}")
    public ResponseEntity<String> rejectPost(@PathVariable String type, @PathVariable Long id) {
        try {
            if ("job".equalsIgnoreCase(type)) {
                if (jobRepository.existsById(id)) {
                    jobRepository.deleteById(id);
                    return ResponseEntity.ok("Job rejected and deleted.");
                } else { throw new Exception("Job post not found."); }
            } else if ("guidance".equalsIgnoreCase(type)) {
                guidanceService.deleteById(id);
                return ResponseEntity.ok("Guidance rejected and deleted.");
            } else if ("user".equalsIgnoreCase(type)) {
                userService.deleteUser(id);
                return ResponseEntity.ok("User rejected and deleted.");
            } else {
                return ResponseEntity.badRequest().body("Invalid post type.");
            }
        } catch (Exception e) {
            if (e.getMessage().contains("not found")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Rejection failed.");
        }
    }
}
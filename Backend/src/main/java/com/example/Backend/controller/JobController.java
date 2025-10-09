package com.example.Backend.controller;

import com.example.Backend.model.Job;
import com.example.Backend.repository.JobRepository; // Keep this import
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/jobs")
@CrossOrigin(origins = "*")
public class JobController {

    @Autowired
    private JobRepository jobRepository; // Direct Repository Injection

    // --- ENDPOINT 1: Create a new job ---
    @PostMapping
    public Job createJob(@RequestBody Job job) {
        // isApproved is false by default in the Job model, making it PENDING.
        job.setPostedAt(LocalDateTime.now());
        // ⭐ MODIFIED: Use repository directly to save
        return jobRepository.save(job);
    }

    // --- ENDPOINT 2: Get all jobs (only APPROVED ones) ---
    @GetMapping
    public List<Job> getAllJobs() {
        // ⭐ CRITICAL MODIFICATION: Use the repository method findByIsApproved(true)
        // You MUST ensure JobRepository interface contains: List<Job> findByIsApproved(boolean isApproved);
        return jobRepository.findByIsApproved(true);
    }

    // --- ENDPOINT 3: Delete a job (only poster can delete, based on Roll Number) ---
    @DeleteMapping("/{jobId}")
    public ResponseEntity<Map<String, Object>> deleteJob(
            @PathVariable Long jobId,
            @RequestHeader(value = "X-Rollnumber", required = false) Optional<String> rollnumberHeader
    ) {
        Map<String, Object> response = new HashMap<>();

        if (rollnumberHeader.isEmpty() || rollnumberHeader.get().trim().isEmpty()) {
            response.put("success", false);
            response.put("message", "Authentication required to delete job.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        String userRollNumber = rollnumberHeader.get();

        Job job = jobRepository.findById(jobId).orElse(null);
        if (job == null) {
            response.put("success", false);
            response.put("message", "Job not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        // Check if the header Roll Number matches the job's stored posterRollNumber
        if (!job.getPosterRollNumber().equals(userRollNumber)) {
            response.put("success", false);
            response.put("message", "You can only delete your own jobs.");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response); // 403
        }

        // Use repository directly for user-initiated deletion
        jobRepository.deleteById(jobId);
        response.put("success", true);
        response.put("message", "Job deleted successfully");
        return ResponseEntity.ok(response); // 200 OK
    }
}
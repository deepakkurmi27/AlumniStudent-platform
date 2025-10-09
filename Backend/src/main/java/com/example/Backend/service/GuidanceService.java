package com.example.Backend.service;

import com.example.Backend.model.Guidance;
import com.example.Backend.repository.GuidanceRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GuidanceService {

    private final GuidanceRepository guidanceRepository;

    public GuidanceService(GuidanceRepository guidanceRepository) {
        this.guidanceRepository = guidanceRepository;
    }

    // Only return approved guidance posts for the main feed
    public List<Guidance> getAllApprovedGuidance() {
        return guidanceRepository.findByIsApproved(true);
    }

    // Post a new guidance (isApproved defaults to false in the model)
    public Guidance postGuidance(Guidance guidance) {
        return guidanceRepository.save(guidance);
    }

    // ⭐ MODIFIED/REPLACED: Standard user deletion method, now using Roll Number (assuming Guidance model has posterRollNumber)
    public boolean deleteGuidanceByRollNumber(Long id, String rollnumber) {
        Optional<Guidance> guidanceOpt = guidanceRepository.findById(id);
        if (guidanceOpt.isPresent()) {
            Guidance guidance = guidanceOpt.get();

            // Assuming the Guidance model has a getter for posterRollNumber
            if (guidance.getPosterRollNumber().equals(rollnumber)) {
                guidanceRepository.deleteById(id);
                return true;
            }
        }
        return false;
    }

    // NOTE: The previous deleteGuidance(Long id, String username) is kept/renamed in the Controller for the frontend compatibility but should internally use the Roll Number if the Guidance model is updated.

    // Admin method to set isApproved=true
    public Guidance approvePost(Long id) throws Exception {
        Optional<Guidance> guidanceOpt = guidanceRepository.findById(id);
        if (guidanceOpt.isPresent()) {
            Guidance guidance = guidanceOpt.get();
            // Assuming setter is setPosterApproved or equivalent based on Lombok
            guidance.setApproved(true);
            return guidanceRepository.save(guidance);
        }
        throw new Exception("Guidance post not found for approval.");
    }

    // ⭐ CORRECTED: Admin method to delete (reject) any post by ID, now throwing an exception if not found.
    public void deleteById(Long id) throws Exception {
        if (!guidanceRepository.existsById(id)) {
            throw new Exception("Guidance post not found for deletion.");
        }
        guidanceRepository.deleteById(id);
    }
}
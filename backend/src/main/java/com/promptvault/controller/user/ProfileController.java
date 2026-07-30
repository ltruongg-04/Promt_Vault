package com.promptvault.controller.user;

import com.promptvault.dto.request.UpdateProfileRequest;
import com.promptvault.dto.response.MessageResponse;
import com.promptvault.entity.User;
import com.promptvault.entity.UserProfile;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.UserProfileRepository;
import com.promptvault.repository.UserRepository;
import com.promptvault.security.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Direct profile controller with detailed profile info.
 * GET  /api/v1/me/profile/detail  → returns nested profile data
 *
 * Note: PUT /api/v1/me/profile is handled by UserController → AuthService.
 */
@RestController
@RequestMapping("/api/v1/me/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    @GetMapping("/detail")
    public ResponseEntity<Map<String, Object>> getProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userDetails.getId().toString()));

        UserProfile profile = user.getProfile();

        // Use LinkedHashMap to allow null values (Map.of doesn't allow nulls)
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", user.getId());
        result.put("username", user.getUsername());
        result.put("email", user.getEmail());
        result.put("role", user.getRole().name());
        result.put("status", user.getStatus().name());
        result.put("emailVerified", user.getEmailVerified());

        if (profile != null) {
            Map<String, Object> profileData = new LinkedHashMap<>();
            profileData.put("fullName", profile.getFullName() != null ? profile.getFullName() : "");
            profileData.put("phone", profile.getPhone() != null ? profile.getPhone() : "");
            profileData.put("avatarUrl", profile.getAvatarUrl() != null ? profile.getAvatarUrl() : "");
            profileData.put("dateOfBirth", profile.getDateOfBirth() != null ? profile.getDateOfBirth().toString() : "");
            result.put("profile", profileData);
        } else {
            result.put("profile", Map.of());
        }

        return ResponseEntity.ok(result);
    }
}

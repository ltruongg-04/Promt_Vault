package com.promptvault.controller.user;

import com.promptvault.dto.request.ProfileUpdateRequest;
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

import java.util.Map;

@RestController
@RequestMapping("/api/v1/me/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userDetails.getId().toString()));

        UserProfile profile = user.getProfile();

        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole().name(),
                "status", user.getStatus().name(),
                "emailVerified", user.getEmailVerified(),
                "profile", profile != null ? Map.of(
                        "fullName", profile.getFullName() != null ? profile.getFullName() : "",
                        "phone", profile.getPhone() != null ? profile.getPhone() : "",
                        "avatarUrl", profile.getAvatarUrl() != null ? profile.getAvatarUrl() : "",
                        "dateOfBirth", profile.getDateOfBirth() != null ? profile.getDateOfBirth().toString() : ""
                ) : Map.of()
        ));
    }

    @PutMapping
    public ResponseEntity<MessageResponse> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ProfileUpdateRequest request) {

        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userDetails.getId().toString()));

        UserProfile profile = user.getProfile();
        if (profile == null) {
            profile = UserProfile.builder()
                    .user(user)
                    .build();
        }

        if (request.getFullName() != null) profile.setFullName(request.getFullName());
        if (request.getPhone() != null) profile.setPhone(request.getPhone());
        if (request.getAvatarUrl() != null) profile.setAvatarUrl(request.getAvatarUrl());
        if (request.getDateOfBirth() != null) profile.setDateOfBirth(request.getDateOfBirth());

        userProfileRepository.save(profile);
        return ResponseEntity.ok(MessageResponse.of("Cập nhật thông tin thành công"));
    }
}

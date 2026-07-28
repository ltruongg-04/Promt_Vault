package com.promptvault.dto.response;

import com.promptvault.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserResponse {

    private Long id;
    private String username;
    private String email;
    private String role;
    private String status;
    private Boolean emailVerified;

    // Profile fields
    private String fullName;
    private String phone;
    private String avatarUrl;
    private LocalDate dateOfBirth;

    private LocalDateTime createdAt;

    /**
     * Convert User entity to UserResponse DTO.
     * Does not expose password.
     */
    public static UserResponse fromEntity(User user) {
        UserResponseBuilder builder = UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .role(user.getRole().name())
                .status(user.getStatus().name())
                .emailVerified(user.getEmailVerified())
                .createdAt(user.getCreatedAt());

        if (user.getProfile() != null) {
            builder.fullName(user.getProfile().getFullName())
                    .phone(user.getProfile().getPhone())
                    .avatarUrl(user.getProfile().getAvatarUrl())
                    .dateOfBirth(user.getProfile().getDateOfBirth());
        }

        return builder.build();
    }
}

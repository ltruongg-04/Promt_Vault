package com.promptvault.controller.user;

import com.promptvault.dto.request.ChangePasswordRequest;
import com.promptvault.dto.request.UpdateProfileRequest;
import com.promptvault.dto.response.MessageResponse;
import com.promptvault.dto.response.UserResponse;
import com.promptvault.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;

    /**
     * PUT /api/v1/me/profile
     * Cập nhật thông tin cá nhân.
     */
    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request) {

        UserResponse userResponse = authService.updateProfile(userDetails.getUsername(), request);
        return ResponseEntity.ok(userResponse);
    }

    /**
     * PUT /api/v1/me/change-password
     * Đổi mật khẩu.
     */
    @PutMapping("/change-password")
    public ResponseEntity<MessageResponse> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request) {

        authService.changePassword(userDetails.getUsername(), request);
        return ResponseEntity.ok(MessageResponse.of("Đổi mật khẩu thành công"));
    }
}

package com.promptvault.controller.admin;

import com.promptvault.dto.response.MessageResponse;
import com.promptvault.dto.response.UserResponse;
import com.promptvault.entity.User;
import com.promptvault.enums.UserStatus;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Page<UserResponse>> getAllUsers(
            @RequestParam(required = false) String keyword,
            @PageableDefault(size = 15, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {

        Page<User> users;
        if (keyword != null && !keyword.isBlank()) {
            users = userRepository.findByUsernameContainingOrEmailContaining(keyword.trim(), keyword.trim(), pageable);
        } else {
            users = userRepository.findAll(pageable);
        }

        Page<UserResponse> response = users.map(UserResponse::fromEntity);
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<MessageResponse> updateUserStatus(
            @PathVariable Long id,
            @RequestParam UserStatus status) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id.toString()));

        user.setStatus(status);
        userRepository.save(user);

        return ResponseEntity.ok(MessageResponse.of("Cập nhật trạng thái người dùng thành công"));
    }
}

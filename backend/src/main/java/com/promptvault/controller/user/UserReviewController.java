package com.promptvault.controller.user;

import com.promptvault.dto.request.ReviewRequest;
import com.promptvault.dto.response.MessageResponse;
import com.promptvault.dto.response.ReviewResponse;
import com.promptvault.security.CustomUserDetails;
import com.promptvault.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
public class UserReviewController {

    private final ReviewService reviewService;

    @PostMapping("/products/{productId}/reviews")
    public ResponseEntity<ReviewResponse> createReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId,
            @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(user.getId(), productId, request.getRating(), request.getComment()));
    }

    @PutMapping("/reviews/{reviewId}")
    public ResponseEntity<ReviewResponse> updateReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.ok(reviewService.updateReview(user.getId(), reviewId, request.getRating(), request.getComment()));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<MessageResponse> deleteReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long reviewId) {
        reviewService.deleteReview(user.getId(), reviewId);
        return ResponseEntity.ok(MessageResponse.of("Đã xóa đánh giá"));
    }
}

package com.promptvault.controller.user;

import com.promptvault.dto.response.MessageResponse;
import com.promptvault.dto.response.ReviewResponse;
import com.promptvault.security.CustomUserDetails;
import com.promptvault.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/me")
@RequiredArgsConstructor
public class UserReviewController {

    private final ReviewService reviewService;

    @PostMapping("/products/{productId}/reviews")
    public ResponseEntity<ReviewResponse> createReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId,
            @RequestBody Map<String, Object> body) {
        Integer rating = (Integer) body.get("rating");
        String comment = (String) body.get("comment");
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(user.getId(), productId, rating, comment));
    }

    @PutMapping("/reviews/{reviewId}")
    public ResponseEntity<ReviewResponse> updateReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long reviewId,
            @RequestBody Map<String, Object> body) {
        Integer rating = (Integer) body.get("rating");
        String comment = (String) body.get("comment");
        return ResponseEntity.ok(reviewService.updateReview(user.getId(), reviewId, rating, comment));
    }

    @DeleteMapping("/reviews/{reviewId}")
    public ResponseEntity<MessageResponse> deleteReview(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long reviewId) {
        reviewService.deleteReview(user.getId(), reviewId);
        return ResponseEntity.ok(MessageResponse.of("Đã xóa đánh giá"));
    }
}

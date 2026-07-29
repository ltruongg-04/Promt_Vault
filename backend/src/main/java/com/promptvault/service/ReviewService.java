package com.promptvault.service;

import com.promptvault.dto.response.ReviewResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReviewService {
    Page<ReviewResponse> getProductReviews(Long productId, Pageable pageable);
    ReviewResponse createReview(Long userId, Long productId, Integer rating, String comment);
    ReviewResponse updateReview(Long userId, Long reviewId, Integer rating, String comment);
    void deleteReview(Long userId, Long reviewId);
    Page<ReviewResponse> getAllReviews(Pageable pageable);
    ReviewResponse updateReviewStatus(Long reviewId, String status);
}

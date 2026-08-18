package com.promptvault.service.impl;

import com.promptvault.dto.response.ReviewResponse;
import com.promptvault.entity.Product;
import com.promptvault.entity.Review;
import com.promptvault.entity.User;
import com.promptvault.enums.ReviewStatus;
import com.promptvault.exception.BusinessException;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.ProductRepository;
import com.promptvault.repository.ReviewRepository;
import com.promptvault.repository.UserProductAccessRepository;
import com.promptvault.repository.UserRepository;
import com.promptvault.service.ReviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final UserProductAccessRepository accessRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getProductReviews(Long productId, Pageable pageable) {
        return reviewRepository.findByProductIdAndStatus(productId, ReviewStatus.APPROVED, pageable)
                .map(ReviewResponse::fromEntity);
    }

    @Override
    @Transactional
    public ReviewResponse createReview(Long userId, Long productId, Integer rating, String comment) {
        // Check user has access
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId.toString()));

        if (!product.isFree() && !accessRepository.existsByUserIdAndProductIdAndIsActiveTrue(userId, productId)) {
            throw new IllegalStateException("Bạn cần mua sản phẩm trước khi đánh giá");
        }

        // Check duplicate
        if (reviewRepository.existsByUserIdAndProductId(userId, productId)) {
            throw new BusinessException("Bạn đã đánh giá sản phẩm này rồi");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId.toString()));

        Review review = Review.builder()
                .user(user)
                .product(product)
                .rating(rating.byteValue())
                .comment(comment)
                .build();

        review = reviewRepository.save(review);
        updateProductRating(productId);
        log.info("Review created: user {} -> product {} (rating: {})", userId, productId, rating);
        return ReviewResponse.fromEntity(review);
    }

    @Override
    @Transactional
    public ReviewResponse updateReview(Long userId, Long reviewId, Integer rating, String comment) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId.toString()));
        if (!review.getUser().getId().equals(userId)) {
            throw new SecurityException("Bạn không có quyền sửa đánh giá này");
        }
        review.setRating(rating.byteValue());
        review.setComment(comment);
        review.setStatus(ReviewStatus.PENDING);
        review = reviewRepository.save(review);
        updateProductRating(review.getProduct().getId());
        return ReviewResponse.fromEntity(review);
    }

    @Override
    @Transactional
    public void deleteReview(Long userId, Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId.toString()));
        if (!review.getUser().getId().equals(userId)) {
            throw new SecurityException("Bạn không có quyền xóa đánh giá này");
        }
        Long productId = review.getProduct().getId();
        reviewRepository.delete(review);
        updateProductRating(productId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ReviewResponse> getAllReviews(Pageable pageable) {
        return reviewRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(ReviewResponse::fromEntity);
    }

    @Override
    @Transactional
    public ReviewResponse updateReviewStatus(Long reviewId, String status) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review", "id", reviewId.toString()));
        review.setStatus(ReviewStatus.valueOf(status));
        review = reviewRepository.save(review);
        updateProductRating(review.getProduct().getId());
        return ReviewResponse.fromEntity(review);
    }

    private void updateProductRating(Long productId) {
        Double avg = reviewRepository.getAverageRating(productId);
        long count = reviewRepository.countApprovedByProductId(productId);
        Product product = productRepository.findById(productId).orElse(null);
        if (product != null) {
            product.setRating(avg != null ? BigDecimal.valueOf(avg).setScale(1, RoundingMode.HALF_UP) : BigDecimal.ZERO);
            product.setReviewCount((int) count);
            productRepository.save(product);
        }
    }
}

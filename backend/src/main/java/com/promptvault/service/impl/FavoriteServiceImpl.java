package com.promptvault.service.impl;

import com.promptvault.dto.response.ProductResponse;
import com.promptvault.entity.Favorite;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.FavoriteRepository;
import com.promptvault.repository.ProductRepository;
import com.promptvault.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class FavoriteServiceImpl implements FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final ProductRepository productRepository;

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getUserFavorites(Long userId, Pageable pageable) {
        return favoriteRepository.findByUserId(userId, pageable)
                .map(fav -> ProductResponse.fromEntitySummary(fav.getProduct()));
    }

    @Override
    @Transactional
    public void addFavorite(Long userId, Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Product", "id", productId.toString());
        }
        if (favoriteRepository.existsByUserIdAndProductId(userId, productId)) {
            return; // Already favorited
        }
        Favorite favorite = Favorite.builder()
                .userId(userId)
                .productId(productId)
                .build();
        favoriteRepository.save(favorite);
        log.info("User {} added product {} to favorites", userId, productId);
    }

    @Override
    @Transactional
    public void removeFavorite(Long userId, Long productId) {
        favoriteRepository.deleteByUserIdAndProductId(userId, productId);
        log.info("User {} removed product {} from favorites", userId, productId);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isFavorite(Long userId, Long productId) {
        return favoriteRepository.existsByUserIdAndProductId(userId, productId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Long> getUserFavoriteProductIds(Long userId) {
        return favoriteRepository.findProductIdsByUserId(userId);
    }

    @Override
    @Transactional(readOnly = true)
    public long countUserFavorites(Long userId) {
        return favoriteRepository.countByUserId(userId);
    }
}

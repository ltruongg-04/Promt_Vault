package com.promptvault.service;

import com.promptvault.dto.response.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface FavoriteService {
    Page<ProductResponse> getUserFavorites(Long userId, Pageable pageable);
    void addFavorite(Long userId, Long productId);
    void removeFavorite(Long userId, Long productId);
    boolean isFavorite(Long userId, Long productId);
    List<Long> getUserFavoriteProductIds(Long userId);
    long countUserFavorites(Long userId);
}

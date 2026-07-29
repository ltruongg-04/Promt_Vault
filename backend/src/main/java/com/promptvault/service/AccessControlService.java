package com.promptvault.service;

import com.promptvault.dto.response.ProductResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface AccessControlService {

    /**
     * Check if user has access to a product.
     */
    boolean hasAccess(Long userId, Long productId);

    /**
     * Get user's library (purchased/accessible products).
     */
    Page<ProductResponse> getUserLibrary(Long userId, Pageable pageable);

    /**
     * Get product detail from user's library (with resource URLs).
     */
    Map<String, Object> getLibraryProduct(Long userId, Long productId);

    /**
     * Get product resources with pre-signed URLs (15 min expiry).
     */
    List<Map<String, Object>> getProductResources(Long userId, Long productId);
}

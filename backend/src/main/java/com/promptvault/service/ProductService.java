package com.promptvault.service;

import com.promptvault.dto.request.ProductRequest;
import com.promptvault.dto.response.ProductResponse;
import com.promptvault.enums.AccessType;
import com.promptvault.enums.ProductStatus;
import com.promptvault.enums.ProductType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;

public interface ProductService {

    // Admin
    Page<ProductResponse> getAllProducts(String keyword, Long categoryId, ProductType productType,
                                         AccessType accessType, ProductStatus status,
                                         BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable);

    ProductResponse getProductById(Long id);

    ProductResponse createProduct(ProductRequest request, String creatorEmail);

    ProductResponse updateProduct(Long id, ProductRequest request);

    void updateProductStatus(Long id, ProductStatus status);

    void deleteProduct(Long id);

    // Public
    Page<ProductResponse> getPublishedProducts(String keyword, Long categoryId, ProductType productType,
                                                AccessType accessType, BigDecimal minPrice, BigDecimal maxPrice,
                                                Pageable pageable);

    ProductResponse getProductBySlug(String slug);

    Page<ProductResponse> getFeaturedProducts(Pageable pageable);

    Page<ProductResponse> getLatestProducts(Pageable pageable);

    Page<ProductResponse> getPopularProducts(Pageable pageable);
}

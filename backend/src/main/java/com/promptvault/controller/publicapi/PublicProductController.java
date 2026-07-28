package com.promptvault.controller.publicapi;

import com.promptvault.dto.response.ProductResponse;
import com.promptvault.enums.AccessType;
import com.promptvault.enums.ProductType;
import com.promptvault.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/public/products")
@RequiredArgsConstructor
public class PublicProductController {

    private final ProductService productService;

    /**
     * GET /api/v1/public/products
     * Danh sách sản phẩm published với bộ lọc.
     */
    @GetMapping
    public ResponseEntity<Page<ProductResponse>> getProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ProductType productType,
            @RequestParam(required = false) AccessType accessType,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {

        Page<ProductResponse> products = productService.getPublishedProducts(
                keyword, categoryId, productType, accessType, minPrice, maxPrice, pageable);
        return ResponseEntity.ok(products);
    }

    /**
     * GET /api/v1/public/products/featured
     */
    @GetMapping("/featured")
    public ResponseEntity<Page<ProductResponse>> getFeatured(
            @PageableDefault(size = 8) Pageable pageable) {
        return ResponseEntity.ok(productService.getFeaturedProducts(pageable));
    }

    /**
     * GET /api/v1/public/products/latest
     */
    @GetMapping("/latest")
    public ResponseEntity<Page<ProductResponse>> getLatest(
            @PageableDefault(size = 8) Pageable pageable) {
        return ResponseEntity.ok(productService.getLatestProducts(pageable));
    }

    /**
     * GET /api/v1/public/products/popular
     */
    @GetMapping("/popular")
    public ResponseEntity<Page<ProductResponse>> getPopular(
            @PageableDefault(size = 8) Pageable pageable) {
        return ResponseEntity.ok(productService.getPopularProducts(pageable));
    }

    /**
     * GET /api/v1/public/products/{slug}
     * Chi tiết sản phẩm.
     */
    @GetMapping("/{slug}")
    public ResponseEntity<ProductResponse> getProductBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(productService.getProductBySlug(slug));
    }
}

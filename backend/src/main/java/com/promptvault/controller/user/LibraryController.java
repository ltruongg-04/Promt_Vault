package com.promptvault.controller.user;

import com.promptvault.dto.response.ProductResponse;
import com.promptvault.security.CustomUserDetails;
import com.promptvault.service.AccessControlService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/me/library")
@RequiredArgsConstructor
public class LibraryController {

    private final AccessControlService accessControlService;

    /**
     * Get user's library (purchased products).
     */
    @GetMapping
    public ResponseEntity<Page<ProductResponse>> getLibrary(
            @AuthenticationPrincipal CustomUserDetails user,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(accessControlService.getUserLibrary(user.getId(), pageable));
    }

    /**
     * Get product detail from library (with access info).
     */
    @GetMapping("/{productId}")
    public ResponseEntity<Map<String, Object>> getLibraryProduct(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId) {
        try {
            return ResponseEntity.ok(accessControlService.getLibraryProduct(user.getId(), productId));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Get product resources with pre-signed URLs.
     */
    @GetMapping("/{productId}/resources")
    public ResponseEntity<?> getProductResources(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId) {
        try {
            List<Map<String, Object>> resources = accessControlService.getProductResources(user.getId(), productId);
            return ResponseEntity.ok(resources);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    /**
     * Check if user has access to a product.
     */
    @GetMapping("/check/{productId}")
    public ResponseEntity<Map<String, Boolean>> checkAccess(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId) {
        boolean hasAccess = accessControlService.hasAccess(user.getId(), productId);
        return ResponseEntity.ok(Map.of("hasAccess", hasAccess));
    }
}

package com.promptvault.controller.user;

import com.promptvault.dto.response.MessageResponse;
import com.promptvault.dto.response.ProductResponse;
import com.promptvault.security.CustomUserDetails;
import com.promptvault.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/me/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;

    @GetMapping
    public ResponseEntity<Page<ProductResponse>> getMyFavorites(
            @AuthenticationPrincipal CustomUserDetails user,
            @PageableDefault(size = 12, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(favoriteService.getUserFavorites(user.getId(), pageable));
    }

    @GetMapping("/ids")
    public ResponseEntity<List<Long>> getMyFavoriteIds(
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(favoriteService.getUserFavoriteProductIds(user.getId()));
    }

    @GetMapping("/check/{productId}")
    public ResponseEntity<Map<String, Boolean>> checkFavorite(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId) {
        boolean isFav = favoriteService.isFavorite(user.getId(), productId);
        return ResponseEntity.ok(Map.of("isFavorite", isFav));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<MessageResponse> addFavorite(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId) {
        favoriteService.addFavorite(user.getId(), productId);
        return ResponseEntity.ok(MessageResponse.of("Đã thêm vào yêu thích"));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<MessageResponse> removeFavorite(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Long productId) {
        favoriteService.removeFavorite(user.getId(), productId);
        return ResponseEntity.ok(MessageResponse.of("Đã bỏ yêu thích"));
    }
}

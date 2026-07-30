package com.promptvault.service.impl;

import com.promptvault.dto.response.ProductResponse;
import com.promptvault.entity.Product;
import com.promptvault.entity.ProductResource;
import com.promptvault.entity.UserProductAccess;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.ProductRepository;
import com.promptvault.repository.UserProductAccessRepository;
import com.promptvault.service.AccessControlService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AccessControlServiceImpl implements AccessControlService {

    private final UserProductAccessRepository accessRepository;
    private final ProductRepository productRepository;

    @Value("${app.presigned-url.secret:${jwt.secret:promptvault-presigned-url-secret-key-for-resource-access}}")
    private String signingKey;

    private static final long URL_EXPIRY_MINUTES = 15;

    @Override
    @Transactional(readOnly = true)
    public boolean hasAccess(Long userId, Long productId) {
        // Free products are accessible to everyone
        Product product = productRepository.findById(productId).orElse(null);
        if (product != null && product.isFree()) return true;

        return accessRepository.existsByUserIdAndProductIdAndIsActiveTrue(userId, productId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProductResponse> getUserLibrary(Long userId, Pageable pageable) {
        return accessRepository.findByUserIdAndIsActiveTrue(userId, pageable)
                .map(access -> ProductResponse.fromEntitySummary(access.getProduct()));
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getLibraryProduct(Long userId, Long productId) {
        if (!hasAccess(userId, productId)) {
            throw new SecurityException("Bạn chưa có quyền truy cập sản phẩm này");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId.toString()));

        UserProductAccess access = accessRepository.findByUserIdAndProductId(userId, productId).orElse(null);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", product.getId());
        result.put("name", product.getName());
        result.put("slug", product.getSlug());
        result.put("thumbnailUrl", product.getThumbnailUrl());
        result.put("version", product.getVersion());
        result.put("resourceCount", product.getResources().size());

        if (access != null) {
            result.put("accessType", access.getAccessType().name());
            result.put("startedAt", access.getStartedAt());
            result.put("expiredAt", access.getExpiredAt());
        }

        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getProductResources(Long userId, Long productId) {
        if (!hasAccess(userId, productId)) {
            throw new SecurityException("Bạn chưa có quyền truy cập sản phẩm này");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId.toString()));

        List<Map<String, Object>> resources = new ArrayList<>();
        for (ProductResource res : product.getResources()) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", res.getId());
            item.put("name", res.getResourceName());
            item.put("type", res.getResourceType().name());
            item.put("isDownloadable", res.getIsDownloadable());

            // Generate pre-signed URL (expires in 15 minutes)
            String signedUrl = generatePreSignedUrl(res.getResourceUrl(), userId, productId);
            item.put("url", signedUrl);

            resources.add(item);
        }

        return resources;
    }

    /**
     * Generate a pre-signed URL with HMAC signature and expiry.
     * Format: originalUrl?userId={}&productId={}&expires={}&sig={}
     */
    private String generatePreSignedUrl(String originalUrl, Long userId, Long productId) {
        long expiresAt = Instant.now().plusSeconds(URL_EXPIRY_MINUTES * 60).getEpochSecond();
        String data = originalUrl + "|" + userId + "|" + productId + "|" + expiresAt;

        String signature = hmacSha256(signingKey, data);

        // Build signed URL
        String separator = originalUrl.contains("?") ? "&" : "?";
        return originalUrl + separator
                + "userId=" + userId
                + "&productId=" + productId
                + "&expires=" + expiresAt
                + "&sig=" + signature;
    }

    private String hmacSha256(String key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : hash) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error generating HMAC", e);
        }
    }
}

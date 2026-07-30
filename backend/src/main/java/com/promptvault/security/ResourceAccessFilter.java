package com.promptvault.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;

/**
 * Filter to protect /uploads/files/** resources.
 * Verifies pre-signed URL signature and expiry.
 * Images and videos in /uploads/images/** and /uploads/videos/** are public.
 */
@Component
@Slf4j
public class ResourceAccessFilter extends OncePerRequestFilter {

    @Value("${app.presigned-url.secret:${jwt.secret:promptvault-presigned-url-secret-key-for-resource-access}}")
    private String signingKey;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String path = request.getRequestURI();

        // Only protect /uploads/files/** (paid resources)
        // /uploads/images/** and /uploads/videos/** remain public
        if (!path.startsWith("/uploads/files/")) {
            filterChain.doFilter(request, response);
            return;
        }

        String userId = request.getParameter("userId");
        String productId = request.getParameter("productId");
        String expires = request.getParameter("expires");
        String sig = request.getParameter("sig");

        // All params required
        if (userId == null || productId == null || expires == null || sig == null) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Missing signature parameters");
            return;
        }

        // Check expiry
        try {
            long expiresAt = Long.parseLong(expires);
            if (Instant.now().getEpochSecond() > expiresAt) {
                response.sendError(HttpServletResponse.SC_FORBIDDEN, "URL has expired");
                return;
            }
        } catch (NumberFormatException e) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Invalid expiry");
            return;
        }

        // Reconstruct the original URL (path without query params)
        String originalUrl = path;
        String data = originalUrl + "|" + userId + "|" + productId + "|" + expires;
        String expectedSig = hmacSha256(signingKey, data);

        if (!expectedSig.equals(sig)) {
            response.sendError(HttpServletResponse.SC_FORBIDDEN, "Invalid signature");
            return;
        }

        filterChain.doFilter(request, response);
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

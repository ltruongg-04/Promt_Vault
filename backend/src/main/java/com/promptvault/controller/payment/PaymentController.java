package com.promptvault.controller.payment;

import com.promptvault.config.VnPayConfig;
import com.promptvault.security.CustomUserDetails;
import com.promptvault.service.PaymentService;
import com.promptvault.service.VnPayService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Slf4j
public class PaymentController {

    private final PaymentService paymentService;
    private final VnPayService vnPayService;
    private final VnPayConfig vnPayConfig;

    /**
     * Create VNPay payment URL for an order.
     */
    @PostMapping("/vnpay/create")
    public ResponseEntity<Map<String, String>> createVnPayPayment(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestBody Map<String, Long> body,
            HttpServletRequest request) {

        Long orderId = body.get("orderId");
        if (orderId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "orderId is required"));
        }

        String ipAddress = getClientIp(request);
        String paymentUrl = paymentService.createVnPayPayment(orderId, user.getId(), ipAddress);

        return ResponseEntity.ok(Map.of("paymentUrl", paymentUrl));
    }

    /**
     * VNPay redirect callback (user browser).
     * Redirects to frontend result page with payment status params.
     */
    @GetMapping("/vnpay/callback")
    public ResponseEntity<Void> vnPayCallback(HttpServletRequest request) {
        Map<String, String> params = vnPayService.extractParams(request);
        boolean success = paymentService.processVnPayCallback(params);

        String responseCode = params.getOrDefault("vnp_ResponseCode", "99");
        String txnRef = params.getOrDefault("vnp_TxnRef", "");
        String orderCode = txnRef.contains("_") ? txnRef.substring(0, txnRef.indexOf("_")) : txnRef;

        // Redirect to frontend payment result page
        String redirectUrl = vnPayConfig.getFrontendReturnUrl()
                + "?success=" + success
                + "&responseCode=" + responseCode
                + "&orderCode=" + orderCode;

        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(redirectUrl))
                .build();
    }

    /**
     * VNPay IPN (server-to-server notification).
     * Returns RspCode for VNPay to acknowledge.
     */
    @GetMapping("/vnpay/ipn")
    public ResponseEntity<Map<String, String>> vnPayIpn(HttpServletRequest request) {
        Map<String, String> params = vnPayService.extractParams(request);

        try {
            boolean success = paymentService.processVnPayCallback(params);
            if (success) {
                return ResponseEntity.ok(Map.of("RspCode", "00", "Message", "Confirm Success"));
            } else {
                return ResponseEntity.ok(Map.of("RspCode", "01", "Message", "Order not found or signature invalid"));
            }
        } catch (Exception e) {
            log.error("VNPay IPN error: {}", e.getMessage());
            return ResponseEntity.ok(Map.of("RspCode", "99", "Message", "Unknown error"));
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        if (ip != null && ip.contains(",")) {
            ip = ip.split(",")[0].trim();
        }
        return ip != null ? ip : "127.0.0.1";
    }
}

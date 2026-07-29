package com.promptvault.service;

import jakarta.servlet.http.HttpServletRequest;

import java.util.Map;

public interface VnPayService {

    /**
     * Create VNPay payment URL for an order.
     */
    String createPaymentUrl(Long orderId, String ipAddress);

    /**
     * Verify VNPay callback signature.
     */
    boolean verifySignature(Map<String, String> params);

    /**
     * Extract parameters from VNPay callback request.
     */
    Map<String, String> extractParams(HttpServletRequest request);
}

package com.promptvault.service;

public interface PaymentService {

    /**
     * Create VNPay payment URL for order.
     */
    String createVnPayPayment(Long orderId, Long userId, String ipAddress);

    /**
     * Process VNPay callback/IPN (idempotent).
     */
    boolean processVnPayCallback(java.util.Map<String, String> params);
}

package com.promptvault.service;

public interface EmailService {

    /**
     * Send order confirmation email with product download links.
     */
    void sendOrderConfirmation(String toEmail, String customerName, String orderCode,
                                String productName, String totalAmount);

    /**
     * Send welcome email to newly registered user.
     */
    void sendWelcomeEmail(String toEmail, String username);
}

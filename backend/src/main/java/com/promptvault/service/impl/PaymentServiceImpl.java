package com.promptvault.service.impl;

import com.promptvault.entity.Order;
import com.promptvault.entity.Payment;
import com.promptvault.enums.OrderStatus;
import com.promptvault.enums.PaymentMethod;
import com.promptvault.enums.PaymentStatus;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.OrderRepository;
import com.promptvault.repository.PaymentRepository;
import com.promptvault.service.PaymentService;
import com.promptvault.service.ProductAccessGrantService;
import com.promptvault.service.VnPayService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final VnPayService vnPayService;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final ProductAccessGrantService productAccessGrantService;
    private final com.promptvault.service.EmailService emailService;

    @Override
    @Transactional
    public String createVnPayPayment(Long orderId, Long userId, String ipAddress) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "id", orderId.toString()));

        // Verify ownership
        if (!order.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Đơn hàng không thuộc về bạn");
        }

        // Verify order status
        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.WAITING_PAYMENT) {
            throw new IllegalStateException("Đơn hàng không ở trạng thái có thể thanh toán");
        }

        // Create or reuse payment record
        Optional<Payment> existingPayment = paymentRepository.findByOrderId(orderId);
        if (existingPayment.isEmpty()) {
            Payment payment = Payment.builder()
                    .order(order)
                    .paymentMethod(PaymentMethod.VNPAY)
                    .amount(order.getTotalAmount())
                    .paymentContent("Thanh toan don hang " + order.getOrderCode())
                    .build();
            paymentRepository.save(payment);
        }

        // Update order status
        order.setStatus(OrderStatus.WAITING_PAYMENT);
        orderRepository.save(order);

        return vnPayService.createPaymentUrl(orderId, ipAddress);
    }

    @Override
    @Transactional
    public boolean processVnPayCallback(Map<String, String> params) {
        // 1. Verify signature
        if (!vnPayService.verifySignature(params)) {
            log.error("VNPay callback: Invalid signature");
            return false;
        }

        String responseCode = params.get("vnp_ResponseCode");
        String txnRef = params.get("vnp_TxnRef");
        String transactionNo = params.get("vnp_TransactionNo");

        // Extract order code from txnRef (format: orderCode_timestamp)
        String orderCode = txnRef != null && txnRef.contains("_")
                ? txnRef.substring(0, txnRef.indexOf("_"))
                : txnRef;

        // 2. Idempotent check
        String idempotentKey = "vnpay_" + txnRef + "_" + transactionNo;
        if (paymentRepository.existsByIdempotentKey(idempotentKey)) {
            log.info("VNPay callback: Duplicate callback ignored. idempotentKey={}", idempotentKey);
            return true;
        }

        // 3. Find order
        Order order = orderRepository.findByOrderCode(orderCode).orElse(null);
        if (order == null) {
            log.error("VNPay callback: Order not found. orderCode={}", orderCode);
            return false;
        }

        // 4. Update payment
        Payment payment = paymentRepository.findByOrderId(order.getId()).orElse(null);
        if (payment == null) {
            payment = Payment.builder()
                    .order(order)
                    .paymentMethod(PaymentMethod.VNPAY)
                    .amount(order.getTotalAmount())
                    .build();
        }

        payment.setTransactionCode(transactionNo);
        payment.setIdempotentKey(idempotentKey);
        payment.setPaymentDate(LocalDateTime.now());

        if ("00".equals(responseCode)) {
            // Success
            payment.setPaymentStatus(PaymentStatus.SUCCESS);
            paymentRepository.save(payment);

            // Update order to PAID
            if (order.getStatus() != OrderStatus.PAID) {
                order.setStatus(OrderStatus.PAID);
                orderRepository.save(order);

                // Grant product access via shared service
                productAccessGrantService.grantProductAccess(order);
                log.info("VNPay callback: Payment SUCCESS for order {}", orderCode);

                // Send email notification to user asynchronously
                try {
                    String customerEmail = order.getUser().getEmail();
                    String customerName = order.getUser().getProfile() != null && order.getUser().getProfile().getFullName() != null
                            ? order.getUser().getProfile().getFullName()
                            : order.getUser().getUsername();
                    String productName = order.getItems() != null && !order.getItems().isEmpty()
                            ? order.getItems().get(0).getProductName()
                            : "Sản phẩm PromptVault";
                    String totalAmountFormatted = String.format("%,d VND", order.getTotalAmount().longValue());

                    emailService.sendOrderConfirmation(customerEmail, customerName, orderCode, productName, totalAmountFormatted);
                } catch (Exception e) {
                    log.error("Failed to trigger order confirmation email for order {}: {}", orderCode, e.getMessage());
                }
            }
            return true;
        } else {
            // Failed
            payment.setPaymentStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            log.info("VNPay callback: Payment FAILED for order {}. Code={}", orderCode, responseCode);
            return false;
        }
    }
}

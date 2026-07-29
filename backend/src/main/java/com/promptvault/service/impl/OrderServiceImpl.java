package com.promptvault.service.impl;

import com.promptvault.dto.request.CreateOrderRequest;
import com.promptvault.dto.response.OrderResponse;
import com.promptvault.entity.*;
import com.promptvault.enums.AccessType;
import com.promptvault.enums.OrderStatus;
import com.promptvault.enums.ProductStatus;
import com.promptvault.exception.ResourceNotFoundException;
import com.promptvault.repository.*;
import com.promptvault.service.OrderService;
import com.promptvault.util.OrderCodeGenerator;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final UserProductAccessRepository accessRepository;

    // ==========================================
    // User Operations
    // ==========================================

    @Override
    @Transactional
    public OrderResponse createOrder(Long userId, CreateOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId.toString()));

        // Generate unique order code
        String orderCode;
        do {
            orderCode = OrderCodeGenerator.generate();
        } while (orderRepository.existsByOrderCode(orderCode));

        Order order = Order.builder()
                .orderCode(orderCode)
                .user(user)
                .subtotal(BigDecimal.ZERO)
                .totalAmount(BigDecimal.ZERO)
                .build();

        BigDecimal subtotal = BigDecimal.ZERO;

        for (Long productId : request.getProductIds()) {
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId.toString()));

            // Validate product is published
            if (product.getStatus() != ProductStatus.PUBLISHED) {
                throw new IllegalArgumentException("Sản phẩm '" + product.getName() + "' không khả dụng");
            }

            // Check if user already has access
            if (accessRepository.existsByUserIdAndProductIdAndIsActiveTrue(userId, productId)) {
                throw new IllegalArgumentException("Bạn đã sở hữu sản phẩm '" + product.getName() + "'");
            }

            // Server-side price calculation (never trust client)
            BigDecimal itemPrice = product.getSalePrice() != null
                    ? product.getSalePrice()
                    : product.getPrice();

            OrderItem item = OrderItem.builder()
                    .product(product)
                    .productName(product.getName())
                    .price(itemPrice)
                    .quantity(1)
                    .totalPrice(itemPrice)
                    .build();

            order.addItem(item);
            subtotal = subtotal.add(itemPrice);
        }

        order.setSubtotal(subtotal);
        order.setTotalAmount(subtotal.subtract(order.getDiscountAmount()));

        // If total is 0 (free products), auto-complete
        if (order.getTotalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            order.setStatus(OrderStatus.PAID);
        }

        order = orderRepository.save(order);

        // Grant access for free/zero-amount orders
        if (order.getStatus() == OrderStatus.PAID) {
            grantProductAccess(order);
        }

        log.info("Order created: {} for user {}", order.getOrderCode(), userId);
        return OrderResponse.fromEntity(order);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserId(userId, pageable)
                .map(OrderResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderByCode(Long userId, String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "code", orderCode));
        if (!order.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Order", "code", orderCode);
        }
        return OrderResponse.fromEntity(order);
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(Long userId, String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "code", orderCode));
        if (!order.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Order", "code", orderCode);
        }
        if (order.getStatus() != OrderStatus.PENDING && order.getStatus() != OrderStatus.WAITING_PAYMENT) {
            throw new IllegalStateException("Không thể hủy đơn hàng ở trạng thái " + order.getStatus());
        }
        order.setStatus(OrderStatus.CANCELLED);
        order = orderRepository.save(order);
        log.info("Order cancelled: {}", orderCode);
        return OrderResponse.fromEntity(order);
    }

    // ==========================================
    // Admin Operations
    // ==========================================

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getAllOrders(String keyword, OrderStatus status, Pageable pageable) {
        Specification<Order> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (keyword != null && !keyword.isBlank()) {
                String pattern = "%" + keyword.toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("orderCode")), pattern),
                        cb.like(cb.lower(root.get("user").get("email")), pattern),
                        cb.like(cb.lower(root.get("user").get("username")), pattern)
                ));
            }
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return orderRepository.findAll(spec, pageable).map(OrderResponse::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderByCodeAdmin(String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "code", orderCode));
        return OrderResponse.fromEntity(order);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(String orderCode, OrderStatus newStatus) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order", "code", orderCode));

        OrderStatus oldStatus = order.getStatus();
        order.setStatus(newStatus);
        order = orderRepository.save(order);

        // Grant access when order transitions to PAID
        if (newStatus == OrderStatus.PAID && oldStatus != OrderStatus.PAID) {
            grantProductAccess(order);
        }

        log.info("Order {} status changed: {} -> {}", orderCode, oldStatus, newStatus);
        return OrderResponse.fromEntity(order);
    }

    // ==========================================
    // Private
    // ==========================================

    private void grantProductAccess(Order order) {
        for (OrderItem item : order.getItems()) {
            if (!accessRepository.existsByUserIdAndProductIdAndIsActiveTrue(
                    order.getUser().getId(), item.getProduct().getId())) {
                UserProductAccess access = UserProductAccess.builder()
                        .user(order.getUser())
                        .product(item.getProduct())
                        .order(order)
                        .accessType(AccessType.ONE_TIME_PURCHASE)
                        .build();
                accessRepository.save(access);
                log.info("Access granted: user {} -> product {}",
                        order.getUser().getId(), item.getProduct().getId());
            }
        }
    }
}

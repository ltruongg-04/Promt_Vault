package com.promptvault.service;

import com.promptvault.dto.request.CreateOrderRequest;
import com.promptvault.dto.response.OrderResponse;
import com.promptvault.enums.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface OrderService {

    // User
    OrderResponse createOrder(Long userId, CreateOrderRequest request);
    Page<OrderResponse> getUserOrders(Long userId, Pageable pageable);
    OrderResponse getOrderByCode(Long userId, String orderCode);
    OrderResponse cancelOrder(Long userId, String orderCode);

    // Admin
    Page<OrderResponse> getAllOrders(String keyword, OrderStatus status, Pageable pageable);
    OrderResponse getOrderByCodeAdmin(String orderCode);
    OrderResponse updateOrderStatus(String orderCode, OrderStatus status);
}

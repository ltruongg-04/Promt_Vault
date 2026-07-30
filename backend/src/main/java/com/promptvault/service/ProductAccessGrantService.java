package com.promptvault.service;

import com.promptvault.entity.Order;

/**
 * Shared service for granting product access after payment.
 * Eliminates duplicated logic between OrderService and PaymentService.
 */
public interface ProductAccessGrantService {

    /**
     * Grant product access for all items in the order.
     * Skips items where user already has active access.
     */
    void grantProductAccess(Order order);
}

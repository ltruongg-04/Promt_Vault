package com.promptvault.service.impl;

import com.promptvault.enums.OrderStatus;
import com.promptvault.repository.*;
import com.promptvault.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalProducts", productRepository.count());
        summary.put("totalUsers", userRepository.count());
        summary.put("totalOrders", orderRepository.count());

        // Revenue from PAID orders
        BigDecimal revenue = orderRepository.findAll().stream()
                .filter(o -> o.getStatus() == OrderStatus.PAID)
                .map(o -> o.getTotalAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.put("totalRevenue", revenue);

        summary.put("totalReviews", reviewRepository.count());
        return summary;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRevenueChart(int months) {
        // Simplified: return monthly revenue for last N months
        List<Map<String, Object>> chart = new ArrayList<>();
        java.time.LocalDate now = java.time.LocalDate.now();

        for (int i = months - 1; i >= 0; i--) {
            java.time.LocalDate month = now.minusMonths(i);
            java.time.LocalDateTime start = month.withDayOfMonth(1).atStartOfDay();
            java.time.LocalDateTime end = month.withDayOfMonth(month.lengthOfMonth()).atTime(23, 59, 59);

            BigDecimal revenue = orderRepository.findAll().stream()
                    .filter(o -> o.getStatus() == OrderStatus.PAID)
                    .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                    .map(o -> o.getTotalAmount())
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Map<String, Object> point = new LinkedHashMap<>();
            point.put("month", month.getMonthValue() + "/" + month.getYear());
            point.put("revenue", revenue);
            chart.add(point);
        }
        return chart;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getTopProducts(int limit) {
        return productRepository.findAll(PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "soldCount")))
                .map(p -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", p.getId());
                    m.put("name", p.getName());
                    m.put("soldCount", p.getSoldCount());
                    m.put("revenue", p.getEffectivePrice().multiply(BigDecimal.valueOf(p.getSoldCount())));
                    m.put("rating", p.getRating());
                    return m;
                }).getContent();
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRecentOrders(int limit) {
        return orderRepository.findAll(PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(o -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", o.getId());
                    m.put("orderCode", o.getOrderCode());
                    m.put("username", o.getUser().getUsername());
                    m.put("totalAmount", o.getTotalAmount());
                    m.put("status", o.getStatus().name());
                    m.put("createdAt", o.getCreatedAt());
                    return m;
                }).getContent();
    }
}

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
import java.time.LocalDate;
import java.time.LocalDateTime;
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

        // Revenue from PAID orders — single aggregate query instead of findAll()
        BigDecimal revenue = orderRepository.sumTotalAmountByStatus(OrderStatus.PAID);
        summary.put("totalRevenue", revenue);

        summary.put("totalReviews", reviewRepository.count());
        return summary;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getRevenueChart(int months) {
        List<Map<String, Object>> chart = new ArrayList<>();
        LocalDate now = LocalDate.now();

        for (int i = months - 1; i >= 0; i--) {
            LocalDate month = now.minusMonths(i);
            LocalDateTime start = month.withDayOfMonth(1).atStartOfDay();
            LocalDateTime end = month.withDayOfMonth(month.lengthOfMonth()).atTime(23, 59, 59);

            // Single aggregate query per month instead of loading all orders
            BigDecimal revenue = orderRepository.sumTotalAmountByStatusBetween(OrderStatus.PAID, start, end);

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
        // Use a two-step approach: get IDs with paging, then fetch with JOIN FETCH
        var page = orderRepository.findAll(PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt")));
        List<Long> ids = page.getContent().stream().map(o -> o.getId()).toList();

        if (ids.isEmpty()) {
            return List.of();
        }

        return orderRepository.findByIdInWithUser(ids).stream()
                .map(o -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", o.getId());
                    m.put("orderCode", o.getOrderCode());
                    m.put("username", o.getUser() != null ? o.getUser().getUsername() : "N/A");
                    m.put("totalAmount", o.getTotalAmount());
                    m.put("status", o.getStatus().name());
                    m.put("createdAt", o.getCreatedAt());
                    return m;
                }).toList();
    }
}

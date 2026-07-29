package com.promptvault.service;

import java.util.List;
import java.util.Map;

public interface DashboardService {
    Map<String, Object> getSummary();
    List<Map<String, Object>> getRevenueChart(int months);
    List<Map<String, Object>> getTopProducts(int limit);
    List<Map<String, Object>> getRecentOrders(int limit);
}

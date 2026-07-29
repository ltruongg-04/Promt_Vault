"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Star,
  TrendingUp,
} from "lucide-react";

interface DashboardSummary {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  totalReviews: number;
}

interface RevenuePoint {
  month: string;
  revenue: number;
}

interface TopProduct {
  id: number;
  name: string;
  soldCount: number;
  revenue: number;
  rating: number;
}

interface RecentOrder {
  id: number;
  orderCode: string;
  username: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400",
  WAITING_PAYMENT: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400",
  PAID: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400",
  CANCELLED: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400",
  REFUNDED: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400",
};

const formatPrice = (v: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(v);

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(d));

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [revenue, setRevenue] = useState<RevenuePoint[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [s, r, tp, ro] = await Promise.all([
          api.get("/admin/dashboard/summary"),
          api.get("/admin/dashboard/revenue?months=6"),
          api.get("/admin/dashboard/top-products?limit=5"),
          api.get("/admin/dashboard/recent-orders?limit=8"),
        ]);
        setSummary(s.data);
        setRevenue(r.data);
        setTopProducts(tp.data);
        setRecentOrders(ro.data);
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const maxRevenue = Math.max(...revenue.map((r) => r.revenue), 1);

  const stats = [
    { label: "Doanh thu", value: formatPrice(summary?.totalRevenue || 0), icon: <DollarSign className="h-5 w-5" />, color: "from-emerald-500 to-teal-600" },
    { label: "Đơn hàng", value: summary?.totalOrders || 0, icon: <ShoppingBag className="h-5 w-5" />, color: "from-blue-500 to-indigo-600" },
    { label: "Người dùng", value: summary?.totalUsers || 0, icon: <Users className="h-5 w-5" />, color: "from-purple-500 to-pink-600" },
    { label: "Sản phẩm", value: summary?.totalProducts || 0, icon: <Package className="h-5 w-5" />, color: "from-amber-500 to-orange-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 relative overflow-hidden">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${s.color} opacity-10 rounded-bl-[50px]`} />
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-3`}>
              {s.icon}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{s.label}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-emerald-500" /> Doanh thu 6 tháng
          </h2>
          <div className="flex items-end gap-2 h-48">
            {revenue.map((r, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-slate-400 font-medium">
                  {r.revenue > 0 ? formatPrice(r.revenue) : "0"}
                </span>
                <div
                  className="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-lg transition-all duration-500 min-h-[4px]"
                  style={{ height: `${Math.max((r.revenue / maxRevenue) * 100, 2)}%` }}
                />
                <span className="text-[10px] text-slate-400">{r.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <Star className="h-4 w-4 text-amber-500" /> Top sản phẩm bán chạy
          </h2>
          <div className="space-y-3">
            {topProducts.length > 0 ? topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-500">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.soldCount} đã bán · ⭐ {p.rating}</p>
                </div>
                <span className="text-sm font-semibold text-emerald-600">{formatPrice(p.revenue)}</span>
              </div>
            )) : (
              <p className="text-sm text-slate-400 text-center py-8">Chưa có dữ liệu</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-blue-500" /> Đơn hàng gần đây
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
                <th className="text-left px-4 py-3 font-medium text-slate-500">Mã đơn</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Khách hàng</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Tổng tiền</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length > 0 ? recentOrders.map((o) => (
                <tr key={o.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="px-4 py-3 font-mono font-medium text-slate-900 dark:text-white">#{o.orderCode}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{o.username}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{formatPrice(o.totalAmount)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${ORDER_STATUS_COLORS[o.status] || ""}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{formatDate(o.createdAt)}</td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-slate-400">Chưa có đơn hàng</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

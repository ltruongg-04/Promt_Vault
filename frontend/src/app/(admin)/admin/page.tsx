"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/services/api";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Star,
  TrendingUp,
  BarChart3,
  ArrowUpRight,
  Eye,
  MessageSquare,
  ArrowRight,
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

const ORDER_STATUS_MAP: Record<string, { label: string; color: string }> = {
  PENDING: { label: "Chờ xử lý", color: "bg-amber-500/15 text-amber-400" },
  WAITING_PAYMENT: { label: "Chờ TT", color: "bg-blue-500/15 text-blue-400" },
  PAID: { label: "Đã TT", color: "bg-emerald-500/15 text-emerald-400" },
  CANCELLED: { label: "Đã hủy", color: "bg-red-500/15 text-red-400" },
  REFUNDED: { label: "Hoàn tiền", color: "bg-slate-500/15 text-slate-400" },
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
    const load = async () => {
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
    load();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-28 bg-white/[0.03] rounded-2xl animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-white/[0.03] rounded-2xl animate-pulse" />
          <div className="h-80 bg-white/[0.03] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  const maxRevenue = Math.max(...revenue.map((r) => r.revenue), 1);

  const stats = [
    {
      label: "Doanh thu",
      value: formatPrice(summary?.totalRevenue || 0),
      icon: <DollarSign className="h-5 w-5" />,
      gradient: "from-emerald-500 to-teal-600",
      bgGlow: "bg-emerald-500/10",
      href: null,
    },
    {
      label: "Đơn hàng",
      value: String(summary?.totalOrders || 0),
      icon: <ShoppingBag className="h-5 w-5" />,
      gradient: "from-blue-500 to-indigo-600",
      bgGlow: "bg-blue-500/10",
      href: "/admin/orders",
    },
    {
      label: "Người dùng",
      value: String(summary?.totalUsers || 0),
      icon: <Users className="h-5 w-5" />,
      gradient: "from-violet-500 to-purple-600",
      bgGlow: "bg-violet-500/10",
      href: null,
    },
    {
      label: "Sản phẩm",
      value: String(summary?.totalProducts || 0),
      icon: <Package className="h-5 w-5" />,
      gradient: "from-amber-500 to-orange-600",
      bgGlow: "bg-amber-500/10",
      href: "/admin/products",
    },
    {
      label: "Đánh giá",
      value: String(summary?.totalReviews || 0),
      icon: <MessageSquare className="h-5 w-5" />,
      gradient: "from-pink-500 to-rose-600",
      bgGlow: "bg-pink-500/10",
      href: "/admin/reviews",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-sm text-slate-500">
          Cập nhật: {new Date().toLocaleDateString("vi-VN", { day: "2-digit", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s, i) => {
          const CardContent = (
            <div
              key={i}
              className={`rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-5 relative overflow-hidden group transition-colors ${
                s.href ? "hover:border-white/10 cursor-pointer" : ""
              }`}
            >
              <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${s.bgGlow} blur-xl opacity-50 group-hover:opacity-75 transition-opacity`} />
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.gradient} flex items-center justify-center text-white mb-3 shadow-lg`}>
                {s.icon}
              </div>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{s.label}</p>
              <div className="flex items-center justify-between mt-1">
                <p className="text-xl font-bold text-white">{s.value}</p>
                {s.href && <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-slate-400 transition-colors" />}
              </div>
            </div>
          );
          return s.href ? (
            <Link key={i} href={s.href}>{CardContent}</Link>
          ) : (
            <div key={i}>{CardContent}</div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-6">
          <h2 className="font-semibold text-white flex items-center gap-2 mb-6">
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            Doanh thu 6 tháng
          </h2>
          <div className="flex items-end gap-3 h-48">
            {revenue.map((r, i) => {
              const heightPercent = Math.max((r.revenue / maxRevenue) * 100, 3);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[10px] text-slate-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    {r.revenue > 0 ? formatPrice(r.revenue) : "0₫"}
                  </span>
                  <div
                    className="w-full bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-lg transition-all duration-500 hover:from-emerald-500 hover:to-teal-400 cursor-pointer relative"
                    style={{ height: `${heightPercent}%` }}
                  >
                    <div className="absolute inset-0 bg-white/0 hover:bg-white/10 rounded-t-lg transition-colors" />
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium">{r.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-400" />
              Top sản phẩm bán chạy
            </h2>
            <Link href="/admin/products" className="flex items-center gap-1 text-xs text-slate-400 hover:text-violet-400 transition-colors">
              Xem tất cả <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {topProducts.length > 0 ? topProducts.map((p, i) => {
              const medalColors = ["text-amber-400", "text-slate-300", "text-amber-600"];
              return (
                <div key={p.id} className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.03] transition-colors">
                  <span className={`w-7 h-7 rounded-full bg-white/[0.05] flex items-center justify-center text-xs font-bold ${medalColors[i] || "text-slate-500"}`}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {p.soldCount} đã bán · ⭐ {Number(p.rating).toFixed(1)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-400">{formatPrice(p.revenue)}</span>
                </div>
              );
            }) : (
              <p className="text-sm text-slate-500 text-center py-8">Chưa có dữ liệu</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center justify-between">
          <h2 className="font-semibold text-white flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-blue-400" />
            Đơn hàng gần đây
          </h2>
          <Link href="/admin/orders" className="flex items-center gap-1 text-xs text-slate-400 hover:text-violet-400 transition-colors">
            Xem tất cả <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="text-left px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Mã đơn</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Khách hàng</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Tổng tiền</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Trạng thái</th>
                <th className="text-left px-5 py-3 font-medium text-slate-500 text-xs uppercase tracking-wider">Thời gian</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length > 0 ? recentOrders.map((o) => {
                const status = ORDER_STATUS_MAP[o.status] || { label: o.status, color: "bg-slate-500/15 text-slate-400" };
                return (
                  <tr key={o.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3 font-mono font-medium text-white">#{o.orderCode}</td>
                    <td className="px-5 py-3 text-slate-400">{o.username}</td>
                    <td className="px-5 py-3 font-semibold text-white">{formatPrice(o.totalAmount)}</td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">{formatDate(o.createdAt)}</td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-slate-500">Chưa có đơn hàng</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

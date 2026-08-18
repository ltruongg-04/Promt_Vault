"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import orderService, { type OrderResponse } from "@/services/order.service";
import type { PageResponse } from "@/services/product.service";
import {
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  CreditCard,
  Settings,
  Heart,
  FolderOpen,
} from "lucide-react";

const ORDER_STATUS: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
  PENDING: { label: "Chờ xử lý", icon: <Clock className="h-3.5 w-3.5" />, className: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400" },
  WAITING_PAYMENT: { label: "Chờ thanh toán", icon: <CreditCard className="h-3.5 w-3.5" />, className: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400" },
  PAID: { label: "Đã thanh toán", icon: <CheckCircle className="h-3.5 w-3.5" />, className: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" },
  CANCELLED: { label: "Đã hủy", icon: <XCircle className="h-3.5 w-3.5" />, className: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" },
  REFUNDED: { label: "Đã hoàn tiền", icon: <XCircle className="h-3.5 w-3.5" />, className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400" },
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(price);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(date));

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<OrderResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      try {
        const data = await orderService.getMyOrders(page);
        setOrders(data.content);
        setPageData(data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, [page]);

  const handleCancel = async (orderCode: string) => {
    if (!confirm("Bạn có chắc muốn hủy đơn hàng này?")) return;
    try {
      await orderService.cancelOrder(orderCode);
      setOrders((prev) =>
        prev.map((o) => (o.orderCode === orderCode ? { ...o, status: "CANCELLED" } : o))
      );
    } catch (err) {
      console.error("Failed to cancel:", err);
      alert("Không thể hủy đơn hàng");
    }
  };

  return (
    <PublicLayout>
      
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-8 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            <Link href="/account/profile" className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap">
              <Settings className="h-4 w-4" /> Thông tin
            </Link>
            <Link href="/account/favorites" className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap">
              <Heart className="h-4 w-4" /> Yêu thích
            </Link>
            <Link href="/account/orders" className="px-4 py-3 text-sm font-medium border-b-2 border-blue-600 text-blue-600 flex items-center gap-2 whitespace-nowrap">
              <ShoppingBag className="h-4 w-4" /> Đơn hàng
            </Link>
            <Link href="/account/library" className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap">
              <FolderOpen className="h-4 w-4" /> Thư viện
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-blue-600" />
            Lịch sử đơn hàng
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {pageData ? `${pageData.totalElements} đơn hàng` : "Đang tải..."}
          </p>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : orders.length > 0 ? (
            <div className="space-y-4">
              {orders.map((order) => {
                const statusInfo = ORDER_STATUS[order.status] || ORDER_STATUS.PENDING;
                const canCancel = order.status === "PENDING" || order.status === "WAITING_PAYMENT";

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono font-semibold text-slate-900 dark:text-white">
                          #{order.orderCode}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full ${statusInfo.className}`}>
                          {statusInfo.icon} {statusInfo.label}
                        </span>
                      </div>
                      <span className="text-xs text-slate-400">{formatDate(order.createdAt)}</span>
                    </div>

                    {/* Items */}
                    <div className="px-5 py-3 space-y-2">
                      {order.items?.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <span className="text-slate-700 dark:text-slate-300 truncate max-w-[300px]">
                            {item.productName}
                          </span>
                          <span className="text-slate-900 dark:text-white font-medium">
                            {formatPrice(item.totalPrice)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-lg font-bold text-slate-900 dark:text-white">
                        {formatPrice(order.totalAmount)}
                      </span>
                      <div className="flex gap-2">
                        {canCancel && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancel(order.orderCode)}
                            className="rounded-lg text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/20"
                          >
                            Hủy đơn
                          </Button>
                        )}
                        <Link href={`/account/orders/${order.orderCode}`}>
                          <Button variant="outline" size="sm" className="rounded-lg">
                            Chi tiết
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Pagination */}
              {pageData && pageData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button variant="outline" size="sm" disabled={pageData.first} onClick={() => setPage(page - 1)} className="rounded-xl">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-slate-500">Trang {page + 1} / {pageData.totalPages}</span>
                  <Button variant="outline" size="sm" disabled={pageData.last} onClick={() => setPage(page + 1)} className="rounded-xl">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-20">
              <ShoppingBag className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-500 dark:text-slate-400">Chưa có đơn hàng nào.</p>
              <Link href="/products">
                <Button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                  Khám phá sản phẩm
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

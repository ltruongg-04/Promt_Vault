"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import orderService, { type OrderResponse } from "@/services/order.service";
import type { PageResponse } from "@/services/product.service";
import {
  Search,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ORDER_STATUS_OPTIONS: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Chờ xử lý", className: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400" },
  WAITING_PAYMENT: { label: "Chờ thanh toán", className: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400" },
  PAID: { label: "Đã thanh toán", className: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" },
  CANCELLED: { label: "Đã hủy", className: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" },
  REFUNDED: { label: "Hoàn tiền", className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400" },
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(price);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(date));

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<OrderResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);

  // Detail dialog
  const [detailOrder, setDetailOrder] = useState<OrderResponse | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await orderService.adminGetOrders({
        keyword: keyword || undefined,
        status: statusFilter || undefined,
        page,
        size: 15,
      });
      setOrders(data.content);
      setPageData(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, statusFilter, page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(searchInput);
    setPage(0);
  };

  const handleViewDetail = async (orderCode: string) => {
    try {
      const data = await orderService.adminGetOrder(orderCode);
      setDetailOrder(data);
      setDialogOpen(true);
    } catch (err) {
      console.error("Failed to load order:", err);
    }
  };

  const handleStatusChange = async (orderCode: string, newStatus: string) => {
    try {
      await orderService.adminUpdateStatus(orderCode, newStatus);
      fetchOrders();
      if (detailOrder?.orderCode === orderCode) {
        setDetailOrder((prev) => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShoppingBag className="h-6 w-6 text-blue-600" />
          Quản lý đơn hàng
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {pageData ? `${pageData.totalElements} đơn hàng` : "Đang tải..."}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm mã đơn, email, username..."
              className="pl-10 h-10 rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white">Tìm</Button>
        </form>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
          className="h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(ORDER_STATUS_OPTIONS).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Mã đơn</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden sm:table-cell">Khách hàng</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Tổng tiền</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden md:table-cell">Ngày tạo</th>
                <th className="text-right px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-4 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-16 text-center text-slate-400">Chưa có đơn hàng</td></tr>
              ) : (
                orders.map((order) => {
                  const statusInfo = ORDER_STATUS_OPTIONS[order.status] || ORDER_STATUS_OPTIONS.PENDING;
                  return (
                    <tr key={order.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-medium text-slate-900 dark:text-white">
                        #{order.orderCode}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <div>
                          <p className="text-slate-700 dark:text-slate-300">{order.username || "—"}</p>
                          <p className="text-xs text-slate-400">{order.email || ""}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.orderCode, e.target.value)}
                          className={`text-xs font-medium rounded-full px-2.5 py-1 border-0 cursor-pointer ${statusInfo.className}`}
                        >
                          {Object.entries(ORDER_STATUS_OPTIONS).map(([key, val]) => (
                            <option key={key} value={key}>{val.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-slate-400 text-xs">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(order.orderCode)} className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pageData && pageData.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-500">Trang {page + 1} / {pageData.totalPages}</p>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={pageData.first} onClick={() => setPage(page - 1)} className="rounded-lg"><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="sm" disabled={pageData.last} onClick={() => setPage(page + 1)} className="rounded-lg"><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-slate-900 dark:text-white">
              Chi tiết đơn #{detailOrder?.orderCode}
            </DialogTitle>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-400">Khách hàng</span><p className="font-medium text-slate-900 dark:text-white">{detailOrder.username}</p></div>
                <div><span className="text-slate-400">Email</span><p className="font-medium text-slate-900 dark:text-white">{detailOrder.email}</p></div>
                <div><span className="text-slate-400">Ngày tạo</span><p className="font-medium text-slate-900 dark:text-white">{formatDate(detailOrder.createdAt)}</p></div>
                <div><span className="text-slate-400">Trạng thái</span><p className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full mt-1 ${(ORDER_STATUS_OPTIONS[detailOrder.status] || ORDER_STATUS_OPTIONS.PENDING).className}`}>{(ORDER_STATUS_OPTIONS[detailOrder.status] || ORDER_STATUS_OPTIONS.PENDING).label}</p></div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-2">
                {detailOrder.items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{item.productName}</span>
                    <span className="font-medium text-slate-900 dark:text-white">{formatPrice(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-3 flex justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">Tổng cộng</span>
                <span className="text-lg font-bold text-blue-600">{formatPrice(detailOrder.totalAmount)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

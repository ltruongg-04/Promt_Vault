"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import orderService, { type OrderResponse } from "@/services/order.service";
import paymentService from "@/services/payment.service";
import {
  ArrowLeft,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  CreditCard,
  Package,
} from "lucide-react";

const ORDER_STATUS: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Chờ xử lý", className: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800" },
  WAITING_PAYMENT: { label: "Chờ thanh toán", className: "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800" },
  PAID: { label: "Đã thanh toán", className: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800" },
  CANCELLED: { label: "Đã hủy", className: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800" },
  REFUNDED: { label: "Đã hoàn tiền", className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700" },
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(price);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date(date));

export default function OrderDetailPage() {
  const params = useParams();
  const orderCode = params.orderCode as string;

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!orderCode) return;
    orderService
      .getOrder(orderCode)
      .then(setOrder)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [orderCode]);

  const handleCancel = async () => {
    if (!order || !confirm("Bạn có chắc muốn hủy đơn hàng này?")) return;
    try {
      const updated = await orderService.cancelOrder(order.orderCode);
      setOrder(updated);
    } catch (err) {
      console.error("Failed to cancel:", err);
      alert("Không thể hủy đơn hàng");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 mx-auto max-w-3xl px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-lg text-slate-500">Không tìm thấy đơn hàng</p>
            <Link href="/account/orders">
              <Button variant="outline" className="mt-4 gap-2"><ArrowLeft className="h-4 w-4" /> Quay lại</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const statusInfo = ORDER_STATUS[order.status] || ORDER_STATUS.PENDING;
  const canCancel = order.status === "PENDING" || order.status === "WAITING_PAYMENT";

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Back */}
          <Link href="/account/orders">
            <Button variant="ghost" size="sm" className="gap-1 text-slate-500">
              <ArrowLeft className="h-4 w-4" /> Quay lại đơn hàng
            </Button>
          </Link>

          {/* Order header */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-blue-600" />
                  Đơn hàng #{order.orderCode}
                </h1>
                <p className="text-sm text-slate-400 mt-1">{formatDate(order.createdAt)}</p>
              </div>
              <span className={`inline-flex px-3 py-1.5 text-sm font-medium rounded-full border ${statusInfo.className}`}>
                {statusInfo.label}
              </span>
            </div>
          </div>

          {/* Items */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Package className="h-4 w-4" /> Sản phẩm
              </h2>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {order.items?.map((item) => (
                <div key={item.id} className="px-6 py-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{item.productName}</p>
                    <p className="text-sm text-slate-400">SL: {item.quantity} × {formatPrice(item.price)}</p>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatPrice(item.totalPrice)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Tạm tính</span>
                <span className="text-slate-700 dark:text-slate-300">{formatPrice(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500 dark:text-slate-400">Giảm giá</span>
                  <span className="text-green-600">-{formatPrice(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="font-semibold text-slate-900 dark:text-white">Tổng cộng</span>
                <span className="text-xl font-bold text-blue-600">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3">
            {canCancel && (
              <Button
                variant="outline"
                onClick={handleCancel}
                className="rounded-xl text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-900/20"
              >
                Hủy đơn hàng
              </Button>
            )}
            {(order.status === "PENDING" || order.status === "WAITING_PAYMENT") && order.totalAmount > 0 && (
              <Button
                onClick={async () => {
                  try {
                    const url = await paymentService.createVnPayPayment(order.id);
                    window.location.href = url;
                  } catch (err) {
                    console.error("Payment error:", err);
                    alert("Không thể tạo thanh toán. Vui lòng thử lại.");
                  }
                }}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white gap-2"
              >
                <CreditCard className="h-4 w-4" /> Thanh toán VNPay
              </Button>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

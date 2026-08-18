"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ShoppingCart, CreditCard, Shield, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getMediaUrl, formatPrice } from "@/lib/media";
import orderService from "@/services/order.service";
import paymentService from "@/services/payment.service";
import { toast } from "sonner";

interface CheckoutModalProps {
  product: {
    id: number;
    name: string;
    thumbnailUrl?: string;
    price: number;
    salePrice?: number;
  };
  isOpen: boolean;
  onClose: () => void;
}

export default function CheckoutModal({ product, isOpen, onClose }: CheckoutModalProps) {
  const [step, setStep] = useState<"confirm" | "processing" | "redirecting">("confirm");
  const [error, setError] = useState("");

  const effectivePrice = product.salePrice && product.salePrice < product.price
    ? product.salePrice
    : product.price;
  const discount = product.salePrice && product.salePrice < product.price
    ? product.price - product.salePrice
    : 0;

  const handleConfirmPurchase = async () => {
    setStep("processing");
    setError("");

    try {
      // Step 1: Create order
      const order = await orderService.createOrder([product.id]);

      if (effectivePrice === 0) {
        // Free product — order auto-completed
        toast.success("Nhận sản phẩm miễn phí thành công!");
        onClose();
        window.location.href = `/account/library/${product.id}`;
        return;
      }

      // Step 2: Create VNPay payment URL
      setStep("redirecting");
      const paymentUrl = await paymentService.createVnPayPayment(order.id);

      // Step 3: Redirect to VNPay
      window.location.href = paymentUrl;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Có lỗi xảy ra khi tạo đơn hàng";
      setError(message);
      setStep("confirm");
      toast.error(message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md rounded-2xl border border-white/[0.08] bg-[oklch(0.14_0.02_280)] shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-violet-400" />
            Xác nhận mua hàng
          </h2>
          <button
            onClick={onClose}
            disabled={step !== "confirm"}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/[0.06] text-slate-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Product Info */}
        <div className="px-6 py-5 space-y-4">
          <div className="flex gap-4">
            {/* Thumbnail */}
            <div className="w-20 h-20 rounded-xl overflow-hidden bg-white/[0.05] shrink-0">
              {product.thumbnailUrl ? (
                <Image
                  src={getMediaUrl(product.thumbnailUrl) || ""}
                  alt={product.name}
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <ShoppingCart className="h-8 w-8" />
                </div>
              )}
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium text-sm leading-snug line-clamp-2">{product.name}</h3>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-xl font-bold text-white">{formatPrice(effectivePrice)}</span>
                {discount > 0 && (
                  <span className="text-sm text-slate-500 line-through">{formatPrice(product.price)}</span>
                )}
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 space-y-2.5">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Giá sản phẩm</span>
              <span className="text-white">{formatPrice(product.price)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Giảm giá</span>
                <span className="text-emerald-400">-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="border-t border-white/[0.06] pt-2.5 flex justify-between">
              <span className="text-sm font-medium text-white">Tổng thanh toán</span>
              <span className="text-lg font-bold text-violet-400">{formatPrice(effectivePrice)}</span>
            </div>
          </div>

          {/* Payment method */}
          <div className="rounded-xl bg-white/[0.03] border border-violet-500/20 p-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold">
              VN
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-white">VNPay</p>
              <p className="text-xs text-slate-500">ATM / Visa / MasterCard / QR Code</p>
            </div>
            <CheckCircle className="h-5 w-5 text-violet-400" />
          </div>

          {/* Error */}
          {error && (
            <p className="text-sm text-red-400 bg-red-900/20 border border-red-500/20 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/[0.06] space-y-3">
          {/* Trust badges */}
          <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3" /> Bảo mật SSL
            </span>
            <span className="flex items-center gap-1">
              <CreditCard className="h-3 w-3" /> Thanh toán an toàn
            </span>
          </div>

          <Button
            onClick={handleConfirmPurchase}
            disabled={step !== "confirm"}
            className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/25 disabled:opacity-60"
          >
            {step === "processing" ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Đang tạo đơn hàng...
              </>
            ) : step === "redirecting" ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Đang chuyển đến VNPay...
              </>
            ) : effectivePrice === 0 ? (
              <>
                <CheckCircle className="mr-2 h-5 w-5" />
                Nhận miễn phí
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-5 w-5" />
                Thanh toán {formatPrice(effectivePrice)}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

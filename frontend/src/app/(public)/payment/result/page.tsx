"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import {
  CheckCircle, XCircle, Loader2, ShoppingBag,
  ArrowRight, Package, Sparkles,
} from "lucide-react";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [orderCode, setOrderCode] = useState("");

  useEffect(() => {
    // Backend redirect includes: ?success=true&responseCode=00&orderCode=PV...
    const success = searchParams.get("success");
    const responseCode = searchParams.get("responseCode");
    const code = searchParams.get("orderCode");

    if (success === null && responseCode === null) {
      setStatus("failed");
      return;
    }

    setOrderCode(code || "");

    if (success === "true" || responseCode === "00") {
      setStatus("success");
    } else {
      setStatus("failed");
    }
  }, [searchParams]);

  return (
    <PublicLayout>
      <main className="flex-1 flex items-center justify-center min-h-[70vh]">
        <div className="mx-auto max-w-md px-4 text-center space-y-6">
          {status === "loading" ? (
            <div className="space-y-4">
              <Loader2 className="h-16 w-16 text-violet-500 animate-spin mx-auto" />
              <h1 className="text-2xl font-bold text-white">
                Đang xử lý thanh toán...
              </h1>
              <p className="text-slate-500">Vui lòng chờ trong giây lát</p>
            </div>
          ) : status === "success" ? (
            <div className="space-y-6">
              {/* Success animation */}
              <div className="relative mx-auto w-24 h-24">
                <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping" />
                <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <CheckCircle className="h-12 w-12 text-white" />
                </div>
              </div>

              <div>
                <h1 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-400" />
                  Thanh toán thành công!
                </h1>
                <p className="text-slate-400 mt-2">
                  Sản phẩm đã được thêm vào thư viện của bạn
                </p>
                {orderCode && (
                  <p className="text-sm text-slate-500 mt-2">
                    Mã đơn hàng:{" "}
                    <span className="font-mono font-semibold text-violet-400">#{orderCode}</span>
                  </p>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3">
                <Link href="/account/library">
                  <Button className="w-full h-12 gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white rounded-xl text-base font-semibold shadow-lg shadow-violet-500/25">
                    <Package className="h-5 w-5" /> Xem Thư viện của tôi
                  </Button>
                </Link>
                {orderCode && (
                  <Link href={`/account/orders/${orderCode}`}>
                    <Button variant="outline" className="w-full gap-2 rounded-xl border-white/10 text-slate-300 hover:bg-white/[0.05]">
                      <ShoppingBag className="h-4 w-4" /> Chi tiết đơn hàng
                    </Button>
                  </Link>
                )}
                <Link href="/products">
                  <Button variant="ghost" className="w-full gap-2 rounded-xl text-slate-400 hover:text-white">
                    Tiếp tục mua sắm <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Failed */}
              <div className="w-24 h-24 rounded-full bg-red-500/15 flex items-center justify-center mx-auto">
                <XCircle className="h-12 w-12 text-red-400" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Thanh toán thất bại
                </h1>
                <p className="text-slate-400 mt-2">
                  Giao dịch không thành công. Vui lòng thử lại.
                </p>
                {orderCode && (
                  <p className="text-sm text-slate-500 mt-2">
                    Mã đơn hàng: <span className="font-mono font-semibold text-slate-300">#{orderCode}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-col gap-3">
                {orderCode && (
                  <Link href={`/account/orders/${orderCode}`}>
                    <Button className="w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                      <ShoppingBag className="h-4 w-4" /> Xem đơn hàng
                    </Button>
                  </Link>
                )}
                <Link href="/products">
                  <Button variant="outline" className="w-full gap-2 rounded-xl border-white/10 text-slate-300">
                    Quay lại cửa hàng
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}

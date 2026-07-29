"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import paymentService from "@/services/payment.service";
import { CheckCircle, XCircle, Loader2, ShoppingBag, ArrowRight } from "lucide-react";

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [orderCode, setOrderCode] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const processResult = async () => {
      // Check if we have VNPay params
      const responseCode = searchParams.get("vnp_ResponseCode");
      const txnRef = searchParams.get("vnp_TxnRef");

      if (!responseCode || !txnRef) {
        setStatus("failed");
        setMessage("Không tìm thấy thông tin thanh toán");
        return;
      }

      try {
        // Send all params to backend for verification
        const queryString = searchParams.toString();
        const result = await paymentService.checkVnPayCallback(queryString);

        setOrderCode(result.orderCode);
        setMessage(result.message);
        setStatus(result.success ? "success" : "failed");
      } catch {
        // If backend call fails, check vnp_ResponseCode directly
        const code = txnRef.includes("_") ? txnRef.substring(0, txnRef.indexOf("_")) : txnRef;
        setOrderCode(code);
        if (responseCode === "00") {
          setStatus("success");
          setMessage("Thanh toán thành công");
        } else {
          setStatus("failed");
          setMessage("Thanh toán không thành công");
        }
      }
    };

    processResult();
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1 flex items-center justify-center">
        <div className="mx-auto max-w-md px-4 text-center space-y-6">
          {status === "loading" ? (
            <div className="space-y-4">
              <Loader2 className="h-16 w-16 text-blue-500 animate-spin mx-auto" />
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Đang xử lý thanh toán...
              </h1>
              <p className="text-slate-500 dark:text-slate-400">
                Vui lòng chờ trong giây lát
              </p>
            </div>
          ) : status === "success" ? (
            <div className="space-y-6">
              <div className="w-24 h-24 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center mx-auto">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Thanh toán thành công!
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  {message}
                </p>
                {orderCode && (
                  <p className="text-sm text-slate-400 mt-2">
                    Mã đơn hàng: <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">#{orderCode}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {orderCode && (
                  <Link href={`/account/orders/${orderCode}`}>
                    <Button className="gap-2 bg-green-600 hover:bg-green-700 text-white rounded-xl w-full sm:w-auto">
                      <ShoppingBag className="h-4 w-4" /> Xem đơn hàng
                    </Button>
                  </Link>
                )}
                <Link href="/products">
                  <Button variant="outline" className="gap-2 rounded-xl w-full sm:w-auto">
                    Tiếp tục mua sắm <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="w-24 h-24 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto">
                <XCircle className="h-12 w-12 text-red-500" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Thanh toán thất bại
                </h1>
                <p className="text-slate-500 dark:text-slate-400 mt-2">
                  {message || "Giao dịch không thành công. Vui lòng thử lại."}
                </p>
                {orderCode && (
                  <p className="text-sm text-slate-400 mt-2">
                    Mã đơn hàng: <span className="font-mono font-semibold">#{orderCode}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/account/orders">
                  <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl w-full sm:w-auto">
                    <ShoppingBag className="h-4 w-4" /> Xem đơn hàng
                  </Button>
                </Link>
                <Link href="/products">
                  <Button variant="outline" className="gap-2 rounded-xl w-full sm:w-auto">
                    Quay lại cửa hàng
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}

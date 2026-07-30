import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen bg-[oklch(0.1_0.02_280)]">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/3 left-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/3 right-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-[80px]" />
      </div>
      <div className="relative text-center space-y-6 px-4 max-w-md">
        {/* 404 visual */}
        <div className="relative">
          <h1 className="text-[10rem] font-extrabold leading-none text-transparent bg-clip-text bg-gradient-to-br from-violet-900/60 to-purple-900/60 select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-2xl bg-white/[0.05] shadow-xl flex items-center justify-center border border-white/10">
              <Search className="h-8 w-8 text-slate-500" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">
            Trang không tồn tại
          </h2>
          <p className="text-slate-400">
            Trang bạn đang tìm có thể đã bị xóa, đổi tên hoặc tạm thời không khả dụng.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-medium shadow-lg shadow-violet-500/25 transition-all hover:scale-105"
          >
            <ArrowLeft className="h-4 w-4" />
            Về trang chủ
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-slate-300 font-medium hover:bg-white/[0.05] transition-all"
          >
            Xem sản phẩm
          </Link>
        </div>
      </div>
    </main>
  );
}

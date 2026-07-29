import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import { BookOpen, Bell, ArrowRight } from "lucide-react";

export default function BlogPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1 flex items-center justify-center">
        <div className="mx-auto max-w-lg px-4 text-center space-y-6 py-20">
          {/* Icon */}
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 flex items-center justify-center">
            <BookOpen className="h-10 w-10 text-purple-600 dark:text-purple-400" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Blog sắp ra mắt
          </h1>

          {/* Description */}
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
            Chúng tôi đang chuẩn bị những bài viết chất lượng về xu hướng AI,
            hướng dẫn sử dụng công cụ, và tips & tricks để tối ưu workflow của bạn.
          </p>

          {/* Visual placeholder */}
          <div className="grid grid-cols-3 gap-3 py-4">
            <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/20 dark:to-purple-900/20 animate-pulse" />
            <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 animate-pulse [animation-delay:0.5s]" />
            <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-pink-100 to-orange-100 dark:from-pink-900/20 dark:to-orange-900/20 animate-pulse [animation-delay:1s]" />
          </div>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/products">
              <Button className="rounded-xl gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white">
                Khám phá sản phẩm <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <p className="text-xs text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
            <Bell className="h-3.5 w-3.5" />
            Đăng ký tài khoản để nhận thông báo khi có bài viết mới
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

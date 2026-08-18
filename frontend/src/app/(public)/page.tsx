"use client";

import Link from "next/link";
import { useEffect, useState, useCallback } from "react";
import PublicLayout from "@/components/common/PublicLayout";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import productService, { type ProductResponse } from "@/services/product.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import { toast } from "sonner";
import {
  ArrowRight,
  Sparkles,
  Zap,
  TrendingUp,
  Bot,
  GitBranch,
  MessageSquareText,
  Wrench,
  BookOpen,
  Boxes,
  RefreshCw,
  AlertCircle,
  Video,
  Mail,
} from "lucide-react";

// Map category slug/name to icons
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  chatbot: <Bot className="h-6 w-6 text-blue-400" />,
  workflow: <GitBranch className="h-6 w-6 text-violet-400" />,
  prompt: <MessageSquareText className="h-6 w-6 text-amber-400" />,
  "prompt-pack": <MessageSquareText className="h-6 w-6 text-amber-400" />,
  "ai-tool": <Wrench className="h-6 w-6 text-emerald-400" />,
  "cong-cu-ai": <Wrench className="h-6 w-6 text-emerald-400" />,
  course: <BookOpen className="h-6 w-6 text-rose-400" />,
  "khoa-hoc": <BookOpen className="h-6 w-6 text-rose-400" />,
  app: <Boxes className="h-6 w-6 text-cyan-400" />,
  "ung-dung": <Boxes className="h-6 w-6 text-cyan-400" />,
};

function getCategoryIcon(cat: CategoryResponse) {
  const slug = cat.slug?.toLowerCase() || "";
  const name = cat.name?.toLowerCase() || "";

  for (const key of Object.keys(CATEGORY_ICONS)) {
    if (slug.includes(key) || name.includes(key)) {
      return CATEGORY_ICONS[key];
    }
  }
  return <Boxes className="h-6 w-6 text-blue-400" />;
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<ProductResponse[]>([]);
  const [latestProducts, setLatestProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featured, latest, cats] = await Promise.all([
          productService.getFeaturedProducts(4),
          productService.getLatestProducts(8),
          categoryService.getActiveCategories(),
        ]);
        setFeaturedProducts(featured.content);
        setLatestProducts(latest.content);
        setCategories(cats);
      } catch (error) {
        console.error("Failed to fetch homepage data:", error);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <PublicLayout>
          {/* Hero Banner */}
          <section className="relative overflow-hidden mx-4 mt-4 rounded-2xl">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.2_0.08_280)] via-[oklch(0.18_0.06_300)] to-[oklch(0.2_0.08_320)] rounded-2xl" />
            {/* Glow effects */}
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-500/10 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[80px]" />
            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:48px_48px]" />

            <div className="relative px-8 py-12 md:py-16 flex items-center gap-8">
              {/* Icon */}
              <div className="hidden md:flex shrink-0 w-16 h-16 rounded-2xl bg-white/5 border border-white/10 items-center justify-center">
                <Video className="h-8 w-8 text-violet-400" />
              </div>

              <div className="flex-1 space-y-4">
                {/* Badge */}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/20 text-xs font-medium text-violet-300">
                  <Sparkles className="h-3 w-3" />
                  Nền tảng tài nguyên AI hàng đầu
                </span>

                <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">
                  Tools hỗ trợ làm{" "}
                  <span className="text-gradient">video AI</span>{" "}
                  tốt nhất
                </h1>

                <p className="text-sm text-slate-400 max-w-lg">
                  Khám phá Chatbot AI, Workflow tự động, Prompt miễn phí và hàng trăm công cụ AI chuyên nghiệp.
                </p>

                <div className="flex items-center gap-3 pt-1">
                  <Link href="/products">
                    <Button className="h-10 px-5 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl shadow-lg shadow-white/10 transition-all hover:scale-105 text-sm">
                      Dùng thử ngay
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/prompts">
                    <Button variant="outline" className="h-10 px-5 border-white/15 text-white hover:bg-white/5 font-medium rounded-xl text-sm">
                      <Zap className="mr-2 h-4 w-4" />
                      Prompt miễn phí
                    </Button>
                  </Link>
                </div>
              </div>

              {/* Decorative icon (right side) */}
              <div className="hidden xl:flex shrink-0 w-16 h-16 rounded-2xl bg-white/5 border border-white/10 items-center justify-center animate-float">
                <Video className="h-8 w-8 text-violet-400/50" />
              </div>
            </div>
          </section>

          {/* Error state */}
          {hasError && !isLoading && (
            <section className="py-16">
              <div className="mx-auto max-w-7xl px-6 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 mb-4">
                  <AlertCircle className="h-7 w-7 text-amber-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  Không thể tải dữ liệu
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  Hệ thống đang bảo trì hoặc kết nối mạng gặp sự cố.
                </p>
                <Button
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="rounded-xl gap-2 border-white/10 text-white hover:bg-white/5"
                >
                  <RefreshCw className="h-4 w-4" />
                  Thử lại
                </Button>
              </div>
            </section>
          )}

          {/* Featured Products — Chatbot Hot */}
          {featuredProducts.length > 0 && (
            <section className="py-10 px-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-orange-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      Chatbot <span className="text-gradient italic">Hot</span>
                    </h2>
                    <p className="text-xs text-slate-500">
                      Những chatbot được yêu thích nhất
                    </p>
                  </div>
                </div>
                <Link href="/products">
                  <Button variant="ghost" className="gap-1 text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 text-sm">
                    Xem tất cả <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* Categories */}
          {categories.length > 0 && (
            <section className="py-8 px-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <Boxes className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Danh mục</h2>
                  <p className="text-xs text-slate-500">
                    Khám phá sản phẩm theo nhu cầu
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?categoryId=${cat.id}`}
                    className="group flex flex-col items-center gap-2.5 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-violet-500/20 hover:bg-violet-500/5 transition-all duration-300"
                  >
                    <div className="w-11 h-11 rounded-xl bg-white/[0.05] flex items-center justify-center group-hover:scale-110 transition-transform">
                      {getCategoryIcon(cat)}
                    </div>
                    <span className="text-xs font-medium text-slate-400 group-hover:text-white text-center transition-colors">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Latest Products */}
          {latestProducts.length > 0 && (
            <section className="py-10 px-4">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <Sparkles className="h-5 w-5 text-violet-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Mới nhất</h2>
                    <p className="text-xs text-slate-500">
                      Các sản phẩm vừa được đăng tải
                    </p>
                  </div>
                </div>
                <Link href="/products?sort=createdAt,desc">
                  <Button variant="ghost" className="gap-1 text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 text-sm">
                    Xem tất cả <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
                {latestProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}

          {/* Loading state */}
          {isLoading && (
            <section className="py-20">
              <div className="mx-auto max-w-7xl px-6">
                <div className="space-y-4">
                  {/* Skeleton hero */}
                  <div className="h-48 rounded-2xl bg-white/[0.03] animate-pulse" />
                  {/* Skeleton grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="rounded-2xl bg-white/[0.03] animate-pulse">
                        <div className="aspect-[4/5]" />
                        <div className="p-4 space-y-2">
                          <div className="h-4 w-3/4 bg-white/[0.05] rounded" />
                          <div className="h-3 w-1/2 bg-white/[0.05] rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Newsletter CTA */}
          <section className="mx-4 my-8 rounded-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-[oklch(0.2_0.06_280)] to-[oklch(0.18_0.04_300)]" />
            <div className="absolute top-0 right-0 w-64 h-64 bg-violet-500/10 rounded-full blur-[80px]" />
            <div className="relative px-8 py-10 md:flex md:items-center md:justify-between gap-8">
              <div className="space-y-2 mb-6 md:mb-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/20 text-xs font-medium text-violet-300">
                  <Mail className="h-3 w-3" />
                  Newsletter
                </span>
                <h2 className="text-2xl font-bold text-white">
                  Nhận <span className="text-gradient italic">prompt mới</span> mỗi tuần
                </h2>
                <p className="text-sm text-slate-400">
                  Đăng ký để cập nhật prompt hot và tips tạo video AI chuyên nghiệp.
                </p>
              </div>
              <div className="flex gap-3">
                <div className="relative flex-1 md:w-72">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    placeholder="Email của bạn"
                    className="w-full h-11 pl-10 pr-4 text-sm rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50"
                  />
                </div>
                <Button
                  className="h-11 px-6 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl shrink-0"
                  onClick={() => toast.info("Tính năng newsletter đang được phát triển, bạn sẽ sớm nhận được thông báo!")}
                >
                  Đăng ký
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
    </PublicLayout>
  );
}

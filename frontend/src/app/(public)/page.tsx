"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import productService, { type ProductResponse } from "@/services/product.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import {
  ArrowRight,
  Sparkles,
  Zap,
  Package,
  TrendingUp,
  Bot,
  GitBranch,
  MessageSquareText,
  Wrench,
  BookOpen,
  Boxes,
  ShieldCheck,
  Headphones,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

// Map category slug/name to icons
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  chatbot: <Bot className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
  workflow: <GitBranch className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
  prompt: <MessageSquareText className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
  "prompt-pack": <MessageSquareText className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
  "ai-tool": <Wrench className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
  "cong-cu-ai": <Wrench className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />,
  course: <BookOpen className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
  "khoa-hoc": <BookOpen className="h-6 w-6 text-rose-600 dark:text-rose-400" />,
  app: <Boxes className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
  "ung-dung": <Boxes className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />,
};

function getCategoryIcon(cat: CategoryResponse) {
  const slug = cat.slug?.toLowerCase() || "";
  const name = cat.name?.toLowerCase() || "";

  for (const key of Object.keys(CATEGORY_ICONS)) {
    if (slug.includes(key) || name.includes(key)) {
      return CATEGORY_ICONS[key];
    }
  }
  return <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />;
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
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-purple-950 text-white">
          {/* Background effects */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse [animation-delay:1s]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl" />
            {/* Grid pattern overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 md:py-32">
            <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Nền tảng tài nguyên AI hàng đầu Việt Nam</span>
              </div>

              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
                Khám phá & Sáng tạo với{" "}
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  AI Resources
                </span>
              </h1>

              <p className="text-lg md:text-xl text-blue-100/80 max-w-2xl mx-auto">
                Prompt miễn phí, Chatbot tùy chỉnh, Workflow tự động hóa và hàng trăm công cụ AI chờ bạn khám phá.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/products">
                  <Button size="lg" className="h-12 px-8 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl shadow-xl shadow-blue-500/20 transition-all hover:scale-105 hover:shadow-2xl">
                    <Package className="mr-2 h-5 w-5" />
                    Xem sản phẩm
                  </Button>
                </Link>
                <Link href="/prompts">
                  <Button size="lg" variant="outline" className="h-12 px-8 border-white/30 text-white hover:bg-white/10 font-semibold rounded-xl transition-all hover:scale-105">
                    <Zap className="mr-2 h-5 w-5" />
                    Prompt miễn phí
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section — Why Choose Us */}
        <section className="py-16 bg-white dark:bg-slate-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                Tại sao chọn PromptVault?
              </h2>
              <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                Nền tảng uy tín với sản phẩm AI chất lượng cao, được kiểm duyệt kỹ lưỡng
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="group relative p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Chất lượng đảm bảo
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Mọi sản phẩm đều được kiểm duyệt bởi đội ngũ chuyên gia AI trước khi đăng tải.
                </p>
              </div>

              <div className="group relative p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl hover:shadow-purple-500/5 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Headphones className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Hỗ trợ tận tâm
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Đội ngũ hỗ trợ 24/7 sẵn sàng giải đáp mọi thắc mắc và hướng dẫn sử dụng.
                </p>
              </div>

              <div className="group relative p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <RefreshCw className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                  Cập nhật liên tục
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Sản phẩm được cập nhật thường xuyên theo xu hướng AI mới nhất trên thế giới.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Error state */}
        {hasError && !isLoading && (
          <section className="py-20">
            <div className="mx-auto max-w-7xl px-4 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 mb-4">
                <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                Không thể tải dữ liệu
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-4">
                Hệ thống đang bảo trì hoặc kết nối mạng gặp sự cố. Vui lòng thử lại sau.
              </p>
              <Button
                onClick={() => window.location.reload()}
                variant="outline"
                className="rounded-xl gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Thử lại
              </Button>
            </div>
          </section>
        )}

        {/* Categories Section */}
        {categories.length > 0 && (
          <section className="py-16 bg-slate-50 dark:bg-slate-900/50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-10">
                <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                  Danh mục sản phẩm
                </h2>
                <p className="mt-2 text-slate-500 dark:text-slate-400">
                  Khám phá sản phẩm AI theo nhu cầu của bạn
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?categoryId=${cat.id}`}
                    className="group flex flex-col items-center gap-3 p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg hover:shadow-blue-500/5 transition-all duration-300"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {getCategoryIcon(cat)}
                    </div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 text-center">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section className="py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="h-7 w-7 text-blue-600" />
                    Sản phẩm nổi bật
                  </h2>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    Được yêu thích và đánh giá cao nhất
                  </p>
                </div>
                <Link href="/products">
                  <Button variant="ghost" className="gap-1 text-blue-600 dark:text-blue-400 hover:scale-105 transition-transform">
                    Xem tất cả <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Latest Products */}
        {latestProducts.length > 0 && (
          <section className="py-16 bg-slate-50 dark:bg-slate-900/50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sparkles className="h-7 w-7 text-purple-600" />
                    Mới nhất
                  </h2>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    Các sản phẩm vừa được đăng tải
                  </p>
                </div>
                <Link href="/products?sort=createdAt,desc">
                  <Button variant="ghost" className="gap-1 text-blue-600 dark:text-blue-400 hover:scale-105 transition-transform">
                    Xem tất cả <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {latestProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Loading state */}
        {isLoading && (
          <section className="py-32">
            <div className="mx-auto max-w-7xl px-4 text-center">
              <div className="animate-pulse space-y-4">
                <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg mx-auto" />
                <div className="h-4 w-96 max-w-full bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-blue-600 via-purple-600 to-blue-700 text-white relative overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-10 right-20 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-10 left-20 w-80 h-80 bg-purple-400/10 rounded-full blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-4xl px-4 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Sẵn sàng nâng cấp workflow với AI?
            </h2>
            <p className="text-lg text-blue-100/80 max-w-2xl mx-auto">
              Tham gia cộng đồng hàng nghìn người dùng đang tận dụng sức mạnh AI để tối ưu công việc hàng ngày.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/register">
                <Button size="lg" className="h-12 px-8 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl shadow-xl transition-all hover:scale-105">
                  Đăng ký miễn phí
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline" className="h-12 px-8 border-white/30 text-white hover:bg-white/10 font-semibold rounded-xl transition-all hover:scale-105">
                  Khám phá sản phẩm
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

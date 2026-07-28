"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import productService, { type ProductResponse } from "@/services/product.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import { ArrowRight, Sparkles, Zap, Package, TrendingUp } from "lucide-react";

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<ProductResponse[]>([]);
  const [latestProducts, setLatestProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
          <div className="absolute inset-0">
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-3xl" />
          </div>

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 md:py-32">
            <div className="max-w-3xl mx-auto text-center space-y-8">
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
                  <Button size="lg" className="h-12 px-8 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl shadow-xl shadow-blue-500/20">
                    <Package className="mr-2 h-5 w-5" />
                    Xem sản phẩm
                  </Button>
                </Link>
                <Link href="/prompts">
                  <Button size="lg" variant="outline" className="h-12 px-8 border-white/30 text-white hover:bg-white/10 font-semibold rounded-xl">
                    <Zap className="mr-2 h-5 w-5" />
                    Prompt miễn phí
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 max-w-md mx-auto pt-8 border-t border-white/10">
                <div className="text-center">
                  <p className="text-2xl font-bold">100+</p>
                  <p className="text-sm text-blue-200/60">Sản phẩm AI</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">500+</p>
                  <p className="text-sm text-blue-200/60">Prompt miễn phí</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">1K+</p>
                  <p className="text-sm text-blue-200/60">Người dùng</p>
                </div>
              </div>
            </div>
          </div>
        </section>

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
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Package className="h-6 w-6 text-blue-600 dark:text-blue-400" />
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
                  <Button variant="ghost" className="gap-1 text-blue-600 dark:text-blue-400">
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
                  <Button variant="ghost" className="gap-1 text-blue-600 dark:text-blue-400">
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

        {/* Empty state when loading */}
        {isLoading && (
          <section className="py-32">
            <div className="mx-auto max-w-7xl px-4 text-center">
              <div className="animate-pulse space-y-4">
                <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg mx-auto" />
                <div className="h-4 w-96 bg-slate-200 dark:bg-slate-800 rounded mx-auto" />
                <div className="grid grid-cols-4 gap-6 mt-8">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import productService, { type ProductResponse, type PageResponse } from "@/services/product.service";
import { Search, ChevronLeft, ChevronRight, Zap, Sparkles } from "lucide-react";

function PromptsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<ProductResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const keyword = searchParams.get("keyword") || "";
  const sort = searchParams.get("sort") || "createdAt,desc";
  const page = parseInt(searchParams.get("page") || "0");
  const [searchInput, setSearchInput] = useState(keyword);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productService.getProducts({
        keyword: keyword || undefined,
        accessType: "FREE",
        sort: sort || undefined,
        page,
        size: 12,
      });
      setProducts(data.content);
      setPageData(data);
    } catch (error) {
      console.error("Failed to fetch free prompts:", error);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "0");
    router.push(`/prompts?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("keyword", searchInput);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 text-white py-16">
          <div className="absolute inset-0">
            <div className="absolute top-10 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-sm">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>100% Miễn phí</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold">
              Thư viện Prompt{" "}
              <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">
                Miễn Phí
              </span>
            </h1>
            <p className="text-lg text-emerald-100/80 max-w-2xl mx-auto">
              Hàng trăm prompt chất lượng cao cho ChatGPT, Midjourney, Stable Diffusion và nhiều AI khác.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Search */}
          <div className="flex gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm kiếm prompt..."
                  className="pl-10 h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
              </div>
              <Button type="submit" className="h-11 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white">
                Tìm
              </Button>
            </form>
          </div>

          {/* Sort + count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {pageData ? `${pageData.totalElements} prompt miễn phí` : "Đang tải..."}
            </p>
            <select
              value={sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 text-sm"
            >
              <option value="createdAt,desc">Mới nhất</option>
              <option value="viewCount,desc">Xem nhiều</option>
              <option value="rating,desc">Đánh giá cao</option>
            </select>
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800 h-72" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Sparkles className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-500 dark:text-slate-400">
                Chưa có prompt miễn phí nào.
              </p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                Chúng tôi đang cập nhật — quay lại sớm nhé!
              </p>
            </div>
          )}

          {/* Pagination */}
          {pageData && pageData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.first}
                onClick={() => updateFilter("page", String(page - 1))}
                className="rounded-xl"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(pageData.totalPages, 7) }, (_, i) => {
                let pageNum = i;
                if (pageData.totalPages > 7) {
                  if (page < 4) pageNum = i;
                  else if (page > pageData.totalPages - 4) pageNum = pageData.totalPages - 7 + i;
                  else pageNum = page - 3 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter("page", String(pageNum))}
                    className={`rounded-xl min-w-[36px] ${pageNum === page ? "bg-emerald-600 text-white" : ""}`}
                  >
                    {pageNum + 1}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.last}
                onClick={() => updateFilter("page", String(page + 1))}
                className="rounded-xl"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function PromptsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
          <div className="animate-spin h-8 w-8 border-4 border-emerald-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <PromptsContent />
    </Suspense>
  );
}

"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import productService, { type ProductResponse, type PageResponse } from "@/services/product.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import { PRODUCT_TYPE_LABELS, ACCESS_TYPE_LABELS } from "@/constants";
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from "lucide-react";

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<ProductResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filters from URL
  const keyword = searchParams.get("keyword") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const productType = searchParams.get("productType") || "";
  const accessType = searchParams.get("accessType") || "";
  const sort = searchParams.get("sort") || "createdAt,desc";
  const page = parseInt(searchParams.get("page") || "0");

  const [searchInput, setSearchInput] = useState(keyword);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productService.getProducts({
        keyword: keyword || undefined,
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        productType: productType || undefined,
        accessType: accessType || undefined,
        sort: sort || undefined,
        page,
        size: 12,
      });
      setProducts(data.content);
      setPageData(data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, categoryId, productType, accessType, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    categoryService.getActiveCategories().then(setCategories).catch(console.error);
  }, []);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "0");
    router.push(`/products?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("keyword", searchInput);
  };

  const clearFilters = () => {
    router.push("/products");
    setSearchInput("");
  };

  const hasActiveFilters = keyword || categoryId || productType || accessType;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
              Sản phẩm AI
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              Khám phá kho tàng công cụ và tài nguyên AI
            </p>
          </div>

          {/* Search + Filter Toggle */}
          <div className="flex gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm kiếm sản phẩm..."
                  className="pl-10 h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
              </div>
              <Button type="submit" className="h-11 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white">
                Tìm
              </Button>
            </form>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={`h-11 rounded-xl gap-2 ${showFilters ? "border-blue-500 text-blue-600" : ""}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Bộ lọc</span>
            </Button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mb-6 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Category */}
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Danh mục
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => updateFilter("categoryId", e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                  >
                    <option value="">Tất cả</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Product Type */}
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Loại sản phẩm
                  </label>
                  <select
                    value={productType}
                    onChange={(e) => updateFilter("productType", e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                  >
                    <option value="">Tất cả</option>
                    {Object.entries(PRODUCT_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                {/* Access Type */}
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Loại truy cập
                  </label>
                  <select
                    value={accessType}
                    onChange={(e) => updateFilter("accessType", e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                  >
                    <option value="">Tất cả</option>
                    {Object.entries(ACCESS_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters} className="text-red-500 hover:text-red-600 gap-1">
                  <X className="h-4 w-4" /> Xóa bộ lọc
                </Button>
              )}
            </div>
          )}

          {/* Sort */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {pageData ? `${pageData.totalElements} sản phẩm` : "Đang tải..."}
            </p>
            <select
              value={sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 text-sm"
            >
              <option value="createdAt,desc">Mới nhất</option>
              <option value="price,asc">Giá thấp → cao</option>
              <option value="price,desc">Giá cao → thấp</option>
              <option value="soldCount,desc">Bán chạy</option>
              <option value="viewCount,desc">Xem nhiều</option>
              <option value="rating,desc">Đánh giá cao</option>
            </select>
          </div>

          {/* Products Grid */}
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
              <p className="text-lg text-slate-500 dark:text-slate-400">
                Không tìm thấy sản phẩm nào.
              </p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters} className="mt-4">
                  Xóa bộ lọc
                </Button>
              )}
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
                    className={`rounded-xl min-w-[36px] ${pageNum === page ? "bg-blue-600 text-white" : ""}`}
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

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}

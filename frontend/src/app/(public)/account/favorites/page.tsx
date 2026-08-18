"use client";

import { useEffect, useState } from "react";
import PublicLayout from "@/components/common/PublicLayout";
import ProductCard from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import userService from "@/services/user.service";
import type { ProductResponse } from "@/services/product.service";
import type { PageResponse } from "@/services/product.service";
import Link from "next/link";
import { Heart, Settings, ChevronLeft, ChevronRight, ShoppingBag, FolderOpen } from "lucide-react";

export default function FavoritesPage() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<ProductResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const fetchFavorites = async () => {
      setIsLoading(true);
      try {
        const data = await userService.getFavorites(page);
        setProducts(data.content);
        setPageData(data);
      } catch (err) {
        console.error("Failed to fetch favorites:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFavorites();
  }, [page]);

  return (
    <PublicLayout>
      
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-8 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            <Link
              href="/account/profile"
              className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap"
            >
              <Settings className="h-4 w-4" /> Thông tin cá nhân
            </Link>
            <Link
              href="/account/favorites"
              className="px-4 py-3 text-sm font-medium border-b-2 border-red-500 text-red-600 flex items-center gap-2 whitespace-nowrap"
            >
              <Heart className="h-4 w-4" /> Yêu thích
            </Link>
            <Link
              href="/account/orders"
              className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4" /> Đơn hàng
            </Link>
            <Link
              href="/account/library"
              className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap"
            >
              <FolderOpen className="h-4 w-4" /> Thư viện
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <Heart className="h-6 w-6 text-red-500" />
            Sản phẩm yêu thích
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            {pageData ? `${pageData.totalElements} sản phẩm` : "Đang tải..."}
          </p>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-72 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {pageData && pageData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pageData.first}
                    onClick={() => setPage(page - 1)}
                    className="rounded-xl"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-slate-500 dark:text-slate-400">
                    Trang {page + 1} / {pageData.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pageData.last}
                    onClick={() => setPage(page + 1)}
                    className="rounded-xl"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <Heart className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-500 dark:text-slate-400">
                Bạn chưa yêu thích sản phẩm nào.
              </p>
              <Link href="/products">
                <Button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                  Khám phá sản phẩm
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

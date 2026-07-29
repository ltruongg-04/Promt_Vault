"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import libraryService from "@/services/library.service";
import type { ProductResponse } from "@/services/product.service";
import type { PageResponse } from "@/services/product.service";
import { getMediaUrl, formatPrice } from "@/lib/media";
import {
  Library,
  ChevronLeft,
  ChevronRight,
  Settings,
  Heart,
  ShoppingBag,
  FolderOpen,
} from "lucide-react";

export default function LibraryPage() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<ProductResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const fetchLibrary = async () => {
      setIsLoading(true);
      try {
        const data = await libraryService.getLibrary(page);
        setProducts(data.content);
        setPageData(data);
      } catch (err) {
        console.error("Failed to fetch library:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLibrary();
  }, [page]);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-8 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            <Link href="/account/profile" className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap">
              <Settings className="h-4 w-4" /> Thông tin
            </Link>
            <Link href="/account/favorites" className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap">
              <Heart className="h-4 w-4" /> Yêu thích
            </Link>
            <Link href="/account/orders" className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap">
              <ShoppingBag className="h-4 w-4" /> Đơn hàng
            </Link>
            <Link href="/account/library" className="px-4 py-3 text-sm font-medium border-b-2 border-purple-600 text-purple-600 flex items-center gap-2 whitespace-nowrap">
              <FolderOpen className="h-4 w-4" /> Thư viện
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <FolderOpen className="h-6 w-6 text-purple-600" />
            Thư viện của tôi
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
                  <Link key={product.id} href={`/account/library/${product.id}`}>
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:shadow-lg hover:border-purple-300 dark:hover:border-purple-700 transition-all group">
                      <div className="aspect-video bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                        {product.thumbnailUrl ? (
                          <img
                            src={getMediaUrl(product.thumbnailUrl)}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <FolderOpen className="h-10 w-10 text-slate-300 dark:text-slate-600" />
                          </div>
                        )}
                        <div className="absolute top-2 right-2 px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded bg-purple-600 text-white">
                          Đã sở hữu
                        </div>
                      </div>
                      <div className="p-4 space-y-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2 group-hover:text-purple-600 transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-xs text-slate-400">{product.shortDescription}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {pageData && pageData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <Button variant="outline" size="sm" disabled={pageData.first} onClick={() => setPage(page - 1)} className="rounded-xl">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-slate-500">Trang {page + 1} / {pageData.totalPages}</span>
                  <Button variant="outline" size="sm" disabled={pageData.last} onClick={() => setPage(page + 1)} className="rounded-xl">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <FolderOpen className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-500 dark:text-slate-400">
                Thư viện của bạn đang trống.
              </p>
              <Link href="/products">
                <Button className="mt-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl">
                  Khám phá sản phẩm
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

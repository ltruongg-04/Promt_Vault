"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import productService, { type ProductResponse } from "@/services/product.service";
import { ACCESS_TYPE_LABELS, PRODUCT_TYPE_LABELS } from "@/constants";
import {
  Star,
  Eye,
  ShoppingCart,
  ArrowLeft,
  Tag,
  Package,
  Play,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(0);

  useEffect(() => {
    if (!slug) return;
    const fetchProduct = async () => {
      try {
        const data = await productService.getProductBySlug(slug);
        setProduct(data);
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(price);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 mx-auto max-w-7xl px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="aspect-video bg-slate-200 dark:bg-slate-800 rounded-2xl" />
              <div className="space-y-4">
                <div className="h-8 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                <div className="h-4 w-2/3 bg-slate-200 dark:bg-slate-800 rounded" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              Không tìm thấy sản phẩm
            </h1>
            <Link href="/products">
              <Button variant="outline" className="mt-4 gap-2">
                <ArrowLeft className="h-4 w-4" /> Quay lại
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isFree = product.accessType === "FREE";
  const hasDiscount =
    product.salePrice != null &&
    product.salePrice > 0 &&
    product.salePrice < product.price;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400">
              Trang chủ
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-blue-600 dark:hover:text-blue-400">
              Sản phẩm
            </Link>
            {product.categoryName && (
              <>
                <span>/</span>
                <Link
                  href={`/products?categoryId=${product.categoryId}`}
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {product.categoryName}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium truncate max-w-[200px]">
              {product.name}
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left: Media */}
            <div className="lg:col-span-3 space-y-4">
              {/* Main media */}
              <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {product.media && product.media.length > 0 ? (
                  product.media[selectedMedia]?.mediaType === "VIDEO" ? (
                    <div className="w-full h-full flex items-center justify-center bg-slate-900">
                      <Play className="h-16 w-16 text-white/60" />
                    </div>
                  ) : (
                    <img
                      src={
                        product.media[selectedMedia]?.mediaUrl?.startsWith("/")
                          ? `http://localhost:8080${product.media[selectedMedia].mediaUrl}`
                          : product.media[selectedMedia]?.mediaUrl
                      }
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  )
                ) : product.thumbnailUrl ? (
                  <img
                    src={
                      product.thumbnailUrl.startsWith("/")
                        ? `http://localhost:8080${product.thumbnailUrl}`
                        : product.thumbnailUrl
                    }
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="h-20 w-20 text-slate-300 dark:text-slate-600" />
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {product.media && product.media.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {product.media.map((m, i) => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedMedia(i)}
                      className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                        selectedMedia === i
                          ? "border-blue-500 ring-2 ring-blue-500/20"
                          : "border-slate-200 dark:border-slate-700 hover:border-slate-400"
                      }`}
                    >
                      <img
                        src={m.mediaUrl.startsWith("/") ? `http://localhost:8080${m.mediaUrl}` : m.mediaUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Description */}
              <div className="mt-8">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                  Mô tả sản phẩm
                </h2>
                <div className="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-400">
                  {product.description ? (
                    <div dangerouslySetInnerHTML={{ __html: product.description }} />
                  ) : (
                    <p>{product.shortDescription || "Chưa có mô tả."}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Info Panel */}
            <div className="lg:col-span-2">
              <div className="sticky top-24 space-y-6">
                {/* Product info card */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-sm">
                  {/* Badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                      {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
                    </span>
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {ACCESS_TYPE_LABELS[product.accessType] || product.accessType}
                    </span>
                    {product.version && (
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        v{product.version}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                    {product.name}
                  </h1>

                  {/* Short description */}
                  {product.shortDescription && (
                    <p className="text-slate-500 dark:text-slate-400">
                      {product.shortDescription}
                    </p>
                  )}

                  {/* Stats */}
                  <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                    {product.rating > 0 && (
                      <span className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {product.rating} ({product.reviewCount})
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Eye className="h-4 w-4" /> {product.viewCount} lượt xem
                    </span>
                    {product.soldCount > 0 && (
                      <span className="flex items-center gap-1">
                        <ShoppingCart className="h-4 w-4" /> {product.soldCount} đã bán
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    {isFree ? (
                      <span className="text-3xl font-bold text-green-600 dark:text-green-400">
                        Miễn phí
                      </span>
                    ) : hasDiscount ? (
                      <div className="space-y-1">
                        <span className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                          {formatPrice(product.salePrice!)}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-lg line-through text-slate-400">
                            {formatPrice(product.price)}
                          </span>
                          <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                            -{Math.round((1 - product.salePrice! / product.price) * 100)}%
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-3xl font-bold text-slate-900 dark:text-white">
                        {formatPrice(product.price)}
                      </span>
                    )}
                  </div>

                  {/* CTA Button */}
                  <Button className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25">
                    {isFree ? "Nhận miễn phí" : "Mua ngay"}
                  </Button>

                  {/* Creator */}
                  {product.createdByUsername && (
                    <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-bold">
                        {product.createdByUsername.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {product.createdByUsername}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Tác giả
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                      <Tag className="h-4 w-4" /> Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <Link
                          key={tag.id}
                          href={`/products?keyword=${tag.name}`}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 transition-colors"
                        >
                          {tag.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

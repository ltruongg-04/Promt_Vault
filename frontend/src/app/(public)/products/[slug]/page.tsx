"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import FavoriteButton from "@/components/product/FavoriteButton";
import productService, { type ProductResponse } from "@/services/product.service";
import { ACCESS_TYPE_LABELS, PRODUCT_TYPE_LABELS } from "@/constants";
import { getMediaUrl, formatPrice } from "@/lib/media";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Star,
  Eye,
  ShoppingCart,
  ArrowLeft,
  Tag,
  Package,
  Play,
  CheckCircle,
  Shield,
  Download,
} from "lucide-react";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(0);

  useEffect(() => {
    if (!slug) return;
    const fetchProduct = async () => {
      try {
        const data = await productService.getProductBySlug(slug);
        setProduct(data);
      } catch (err) {
        console.error("Failed to fetch product:", err);
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast.info("Vui lòng đăng nhập để mua sản phẩm", {
        action: {
          label: "Đăng nhập",
          onClick: () => router.push(`/login?callbackUrl=/products/${slug}`),
        },
      });
      return;
    }

    if (product?.accessType === "FREE") {
      toast.success("🎉 Bạn đã nhận sản phẩm miễn phí thành công!", {
        description: "Kiểm tra trong tài khoản của bạn.",
      });
    } else {
      toast.info("Tính năng thanh toán đang được phát triển", {
        description: "Chúng tôi sẽ sớm hỗ trợ mua hàng trực tuyến.",
      });
    }
  };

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
                <div className="h-12 w-full bg-slate-200 dark:bg-slate-800 rounded-xl mt-6" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="w-20 h-20 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Package className="h-10 w-10 text-slate-400" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Không tìm thấy sản phẩm
            </h1>
            <p className="text-slate-500 dark:text-slate-400">
              Sản phẩm này có thể đã bị xóa hoặc không tồn tại.
            </p>
            <Link href="/products">
              <Button variant="outline" className="mt-2 gap-2 rounded-xl">
                <ArrowLeft className="h-4 w-4" /> Quay lại sản phẩm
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

  // Sanitize description — strip script tags as basic XSS protection
  const sanitizedDescription = product.description
    ? product.description
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .replace(/on\w+="[^"]*"/gi, "")
        .replace(/on\w+='[^']*'/gi, "")
    : null;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
            <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Trang chủ
            </Link>
            <span className="text-slate-300 dark:text-slate-600">/</span>
            <Link href="/products" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Sản phẩm
            </Link>
            {product.categoryName && (
              <>
                <span className="text-slate-300 dark:text-slate-600">/</span>
                <Link
                  href={`/products?categoryId=${product.categoryId}`}
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  {product.categoryName}
                </Link>
              </>
            )}
            <span className="text-slate-300 dark:text-slate-600">/</span>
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
                      src={getMediaUrl(product.media[selectedMedia]?.mediaUrl)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  )
                ) : product.thumbnailUrl ? (
                  <img
                    src={getMediaUrl(product.thumbnailUrl)}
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
                        src={getMediaUrl(m.mediaUrl)}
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
                  {sanitizedDescription ? (
                    <div dangerouslySetInnerHTML={{ __html: sanitizedDescription }} />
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
                      <span className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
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
                  <Button
                    onClick={handleBuyNow}
                    className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg shadow-blue-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-blue-500/30 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isFree ? (
                      <>
                        <Download className="mr-2 h-5 w-5" />
                        Nhận miễn phí
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-5 w-5" />
                        Mua ngay
                      </>
                    )}
                  </Button>

                  {/* Favorite Button */}
                  <FavoriteButton productId={product.id} className="absolute top-4 right-4" />

                  {/* Trust indicators */}
                  <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <Shield className="h-3.5 w-3.5 text-emerald-500" />
                      Thanh toán an toàn
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                      Hỗ trợ 24/7
                    </span>
                  </div>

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

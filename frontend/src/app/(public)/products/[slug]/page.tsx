"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import DOMPurify from "dompurify";
import Link from "next/link";
import NextImage from "next/image";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import FavoriteButton from "@/components/product/FavoriteButton";
import CheckoutModal from "@/components/checkout/CheckoutModal";
import productService, { type ProductResponse } from "@/services/product.service";
import api from "@/services/api";
import { ACCESS_TYPE_LABELS, PRODUCT_TYPE_LABELS } from "@/constants";
import { getMediaUrl, formatPrice } from "@/lib/media";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import ProductReviews from "@/components/product/ProductReviews";
import {
  Star,
  Eye,
  ShoppingCart,
  ArrowLeft,
  ArrowRight,
  Tag,
  Package,
  Play,
  CheckCircle,
  Shield,
  Download,
  Clock,
  Headphones,
  RefreshCcw,
  Users,
  ChevronLeft,
  ChevronRight,
  Share2,
  Sparkles,
  Flame,
  Cpu,
  Upload,
  Video,
  Image,
  Layers,
  Zap,
  ArrowDown,
  Monitor,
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
  const [showCheckout, setShowCheckout] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);

  // Urgency marketing — random values (stable per session)
  const urgency = useMemo(() => ({
    viewers: Math.floor(Math.random() * 25) + 5,
    remainingDeals: Math.floor(Math.random() * 6) + 2,
  }), []);

  useEffect(() => {
    if (!slug) return;
    const fetchProduct = async () => {
      try {
        const data = await productService.getProductBySlug(slug);
        setProduct(data);
        // Check if user already owns this product
        if (isAuthenticated && data?.id) {
          try {
            const res = await api.get(`/me/library/check/${data.id}`);
            setHasAccess(res.data.hasAccess === true);
          } catch {
            // Not logged in or error — ignore
          }
        }
      } catch {
        setError(true);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [slug, isAuthenticated]);

  const handleBuyNow = () => {
    if (!isAuthenticated) {
      toast.info("Vui lòng đăng nhập để mua sản phẩm!", {
        action: {
          label: "Đăng nhập",
          onClick: () => router.push(`/login?callbackUrl=/products/${slug}`),
        },
      });
      return;
    }
    if (hasAccess) {
      router.push(`/account/library/${product?.id}`);
      return;
    }
    setShowCheckout(true);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Đã copy link sản phẩm!");
  };

  // Media navigation
  const totalMedia = product?.media?.length || 0;
  const prevMedia = () => setSelectedMedia((prev) => (prev > 0 ? prev - 1 : totalMedia - 1));
  const nextMedia = () => setSelectedMedia((prev) => (prev < totalMedia - 1 ? prev + 1 : 0));

  if (isLoading) {
    return (
      <PublicLayout>
        <main className="flex-1 mx-auto max-w-7xl px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-6 w-32 bg-white/[0.05] rounded" />
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
              <div className="lg:col-span-3 space-y-4">
                <div className="aspect-video bg-white/[0.05] rounded-2xl" />
                <div className="flex gap-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-20 h-14 bg-white/[0.05] rounded-lg" />
                  ))}
                </div>
              </div>
              <div className="lg:col-span-2 space-y-4">
                <div className="h-8 w-3/4 bg-white/[0.05] rounded" />
                <div className="h-4 w-full bg-white/[0.05] rounded" />
                <div className="h-12 w-full bg-white/[0.05] rounded-xl mt-6" />
              </div>
            </div>
          </div>
        </main>
      </PublicLayout>
    );
  }

  if (error || !product) {
    return (
      <PublicLayout>
        <main className="flex-1">
          <div className="mx-auto max-w-7xl px-4 py-20 text-center">
            <div className="w-20 h-20 mx-auto rounded-full bg-white/[0.05] flex items-center justify-center">
              <Package className="h-10 w-10 text-slate-600" />
            </div>
            <h1 className="text-2xl font-bold text-white mt-5 mb-2">
              Không tìm thấy sản phẩm
            </h1>
            <p className="text-slate-400">
              Sản phẩm này có thể đã bị xóa hoặc không tồn tại.
            </p>
            <Link href="/products">
              <Button variant="outline" className="mt-2 gap-2 rounded-xl border-white/10 text-white">
                <ArrowLeft className="h-4 w-4" /> Quay lại sản phẩm
              </Button>
            </Link>
          </div>
        </main>
      </PublicLayout>
    );
  }

  const isFree = product.accessType === "FREE";
  const hasDiscount =
    product.salePrice != null &&
    product.salePrice > 0 &&
    product.salePrice < product.price;

  const discountPercent = hasDiscount
    ? Math.round((1 - product.salePrice! / product.price) * 100)
    : 0;

  const savingsAmount = hasDiscount ? product.price - product.salePrice! : 0;

  // Sanitize description with DOMPurify for proper XSS protection
  const sanitizedDescription = product.description
    ? DOMPurify.sanitize(product.description, {
        ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'img', 'blockquote', 'code', 'pre', 'span', 'div', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
        ALLOWED_ATTR: ['href', 'src', 'alt', 'class', 'target', 'rel'],
      })
    : null;

  // Extract YouTube video ID from demo URL
  const youtubeId = product.demoVideoUrl
    ? product.demoVideoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?\s]+)/)?.[1]
    : null;

  // Default benefits if none from backend
  const benefits = product.benefits && product.benefits.length > 0
    ? product.benefits
    : [
        "File sản phẩm gốc — tải về ngay sau khi mua",
        "Hướng dẫn sử dụng chi tiết",
        "Update miễn phí khi có phiên bản mới",
        "Hỗ trợ 1:1 khi gặp lỗi",
      ];

  const warrantyDays = product.warrantyDays || 15;

  // Workflow data
  const workflowSteps = product.workflowSteps || [];
  const inputRequirements = product.inputRequirements || [];
  const outputFormats = product.outputFormats || [];
  const aiToolsUsed = product.aiToolsUsed || [];
  const hasWorkflowData = workflowSteps.length > 0 || inputRequirements.length > 0;

  // Step icon mapping
  const stepIcons = [Upload, Layers, Cpu, Zap, Monitor, Download, CheckCircle, Star];

  return (
    <PublicLayout>
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          {/* Back link */}
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-violet-400 transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại Sản phẩm
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* ==================== LEFT COLUMN ==================== */}
            <div className="lg:col-span-3 space-y-8">

              {/* ===== 1. IMAGE GALLERY CAROUSEL ===== */}
              <div className="space-y-3">
                {/* Main Image */}
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-[oklch(0.12_0.02_280)] border border-white/[0.06] group">
                  {product.media && product.media.length > 0 ? (
                    product.media[selectedMedia]?.mediaType === "VIDEO" ? (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900">
                        <Play className="h-16 w-16 text-white/60" />
                      </div>
                    ) : (
                      <NextImage
                        src={getMediaUrl(product.media[selectedMedia]?.mediaUrl) || ""}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 60vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    )
                  ) : product.thumbnailUrl ? (
                    <NextImage
                      src={getMediaUrl(product.thumbnailUrl) || ""}
                      alt={product.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 60vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="h-20 w-20 text-slate-600" />
                    </div>
                  )}

                  {/* Navigation Arrows */}
                  {totalMedia > 1 && (
                    <>
                      <button
                        onClick={prevMedia}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={nextMedia}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      {/* Counter */}
                      <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
                        {selectedMedia + 1} / {totalMedia}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail Strip */}
                {product.media && product.media.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {product.media.map((m, i) => (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMedia(i)}
                        className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                          selectedMedia === i
                            ? "border-violet-500 ring-2 ring-violet-500/30"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <NextImage
                          src={getMediaUrl(m.mediaUrl) || ""}
                          alt=""
                          width={80}
                          height={56}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* ===== WORKFLOW STEPS TIMELINE ===== */}
              {workflowSteps.length > 0 && (
                <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6">
                  <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Layers className="h-5 w-5 text-cyan-400" />
                    Cách sử dụng
                  </h2>
                  <div className="relative">
                    {/* Vertical line */}
                    <div className="absolute left-5 top-2 bottom-2 w-px bg-gradient-to-b from-cyan-500/50 via-violet-500/50 to-purple-500/50" />

                    <div className="space-y-6">
                      {workflowSteps.map((step, i) => {
                        const Icon = stepIcons[i % stepIcons.length];
                        return (
                          <div key={i} className="relative flex items-start gap-4 group">
                            {/* Step number circle */}
                            <div className="relative z-10 w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 flex items-center justify-center shrink-0 group-hover:from-cyan-500/30 group-hover:to-violet-500/30 transition-all">
                              <Icon className="h-4.5 w-4.5 text-cyan-400" />
                            </div>
                            {/* Step content */}
                            <div className="flex-1 pt-2">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400/70">
                                  Bước {i + 1}
                                </span>
                              </div>
                              <p className="text-sm text-slate-300 leading-relaxed">{step}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ===== INPUT / OUTPUT SPECS ===== */}
              {(inputRequirements.length > 0 || outputFormats.length > 0) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Input Card */}
                  {inputRequirements.length > 0 && (
                    <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-5">
                      <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
                          <Upload className="h-4 w-4 text-blue-400" />
                        </div>
                        Đầu vào (Input)
                      </h3>
                      <ul className="space-y-2.5">
                        {inputRequirements.map((req, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                            <span className="text-sm text-slate-400 leading-relaxed">{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Output Card */}
                  {outputFormats.length > 0 && (
                    <div className="rounded-2xl border border-emerald-500/15 bg-gradient-to-br from-emerald-500/5 to-transparent p-5">
                      <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                          <Download className="h-4 w-4 text-emerald-400" />
                        </div>
                        Kết quả (Output)
                      </h3>
                      <ul className="space-y-2.5">
                        {outputFormats.map((fmt, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                            <span className="text-sm text-slate-300 leading-relaxed">{fmt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* ===== AI TOOLS USED ===== */}
              {aiToolsUsed.length > 0 && (
                <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6">
                  <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Cpu className="h-5 w-5 text-amber-400" />
                    Công cụ AI sử dụng
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {aiToolsUsed.map((tool, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 text-amber-300 border border-amber-500/15 hover:border-amber-500/30 transition-colors"
                      >
                        <Zap className="h-3.5 w-3.5" />
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* ===== BENEFITS CHECKLIST ===== */}
              <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-violet-400" />
                  Bạn sẽ nhận được
                </h2>
                <ul className="space-y-3">
                  {benefits.map((benefit, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-slate-300 text-sm leading-relaxed">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ===== Description ===== */}
              <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-violet-400" />
                  Mô tả sản phẩm
                </h2>
                <div className="prose prose-invert prose-sm max-w-none text-slate-400 prose-headings:text-white prose-strong:text-white prose-a:text-violet-400">
                  {sanitizedDescription ? (
                    <div dangerouslySetInnerHTML={{ __html: sanitizedDescription }} />
                  ) : (
                    <p>{product.shortDescription || "Chưa có mô tả."}</p>
                  )}
                </div>
              </div>

              {/* ===== VIDEO DEMO EMBED ===== */}
              {youtubeId && (
                <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6">
                  <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                    <Play className="h-5 w-5 text-violet-400" />
                    Video demo
                  </h2>
                  <p className="text-sm text-slate-400 mb-4">
                    Xem video demo để hiểu rõ hơn về sản phẩm này
                  </p>
                  <div className="relative aspect-video rounded-xl overflow-hidden">
                    <iframe
                      src={`https://www.youtube.com/embed/${youtubeId}`}
                      title="Video Demo"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full border-0"
                    />
                  </div>
                </div>
              )}

              {/* ===== REVIEWS SECTION ===== */}
              <ProductReviews
                productId={product.id}
                hasAccess={hasAccess}
                initialRating={product.rating}
                initialReviewCount={product.reviewCount}
              />
            </div>

            {/* ==================== RIGHT COLUMN ==================== */}
            <div className="lg:col-span-2">
              <div className="sticky top-24 space-y-5">

                {/* ===== MAIN INFO CARD ===== */}
                <div className="relative rounded-2xl border border-white/[0.06] bg-[oklch(0.14_0.025_280)] p-6 space-y-5">

                  {/* Badge + Save */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/20">
                      <Sparkles className="h-3.5 w-3.5" />
                      {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
                    </span>
                    <FavoriteButton productId={product.id} />
                  </div>

                  {/* Title */}
                  <h1 className="text-xl font-bold text-white leading-tight">
                    {product.name}
                  </h1>

                  {/* Short description */}
                  {product.shortDescription && (
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {product.shortDescription}
                    </p>
                  )}

                  {/* ===== STATS BAR ===== */}
                  <div className="grid grid-cols-4 gap-1 rounded-xl bg-white/[0.03] border border-white/[0.04] p-3">
                    <div className="text-center space-y-1">
                      <Star className="h-4 w-4 mx-auto text-amber-400" />
                      <p className="text-sm font-bold text-white">
                        {product.rating > 0 ? Number(product.rating).toFixed(1) : "Mới"}
                      </p>
                      <p className="text-[10px] text-slate-500">Đánh giá</p>
                    </div>
                    <div className="text-center space-y-1 border-l border-white/[0.06]">
                      <ShoppingCart className="h-4 w-4 mx-auto text-violet-400" />
                      <p className="text-sm font-bold text-white">
                        {product.soldCount > 0 ? product.soldCount : "Mới"}
                      </p>
                      <p className="text-[10px] text-slate-500">Đã bán</p>
                    </div>
                    <div className="text-center space-y-1 border-l border-white/[0.06]">
                      <Clock className="h-4 w-4 mx-auto text-blue-400" />
                      <p className="text-sm font-bold text-white">{warrantyDays} ngày</p>
                      <p className="text-[10px] text-slate-500">Bảo hành</p>
                    </div>
                    <div className="text-center space-y-1 border-l border-white/[0.06]">
                      <Headphones className="h-4 w-4 mx-auto text-emerald-400" />
                      <p className="text-sm font-bold text-white">1:1</p>
                      <p className="text-[10px] text-slate-500">Hỗ trợ</p>
                    </div>
                  </div>

                  {/* ===== PRICE ===== */}
                  <div className="pt-4 border-t border-white/[0.06]">
                    <p className="text-xs text-slate-500 mb-1">Giá</p>
                    {isFree ? (
                      <span className="text-3xl font-extrabold text-emerald-400">
                        Miễn phí
                      </span>
                    ) : hasDiscount ? (
                      <div className="space-y-1.5">
                        <div className="flex items-baseline gap-3">
                          <span className="text-3xl font-extrabold text-violet-400">
                            {formatPrice(product.salePrice!)}
                          </span>
                          <span className="text-base line-through text-slate-500">
                            {formatPrice(product.price)}
                          </span>
                          <span className="px-2 py-0.5 text-xs font-bold rounded bg-red-500/20 text-red-400 border border-red-500/20">
                            -{discountPercent}%
                          </span>
                        </div>
                        <p className="flex items-center gap-1.5 text-sm text-emerald-400">
                          <Clock className="h-3.5 w-3.5" />
                          Tiết kiệm {formatPrice(savingsAmount)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-3xl font-extrabold text-white">
                        {formatPrice(product.price)}
                      </span>
                    )}
                  </div>

                  {/* ===== URGENCY MARKETING ===== */}
                  {!isFree && (
                    <div className="rounded-xl bg-gradient-to-r from-amber-500/10 to-red-500/10 border border-amber-500/15 p-4 space-y-2">
                      <p className="flex items-center gap-2 text-sm text-amber-300">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                        Đang có <strong>{urgency.viewers} người</strong> cùng xem sản phẩm này
                      </p>
                      <p className="flex items-center gap-2 text-sm text-red-300">
                        <Flame className="h-4 w-4 text-red-400" />
                        Nhanh lên! Chỉ còn <strong>{urgency.remainingDeals} lượt</strong> mua với giá ưu đãi!
                      </p>
                      {/* Progress bar */}
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-red-500 transition-all duration-1000"
                          style={{ width: `${((8 - urgency.remainingDeals) / 8) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* ===== CTA BUTTONS ===== */}
                  {hasAccess ? (
                    <Button
                      onClick={() => router.push(`/account/library/${product.id}`)}
                      className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-500/25 transition-all duration-200"
                    >
                      <CheckCircle className="mr-2 h-5 w-5" />
                      Đã sở hữu — Xem thư viện
                    </Button>
                  ) : (
                    <Button
                      onClick={handleBuyNow}
                      className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/25 transition-all duration-200 hover:shadow-xl hover:shadow-violet-500/30 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      {isFree ? (
                        <>
                          <Download className="mr-2 h-5 w-5" />
                          Nhận miễn phí
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="mr-2 h-5 w-5" />
                          {isAuthenticated ? "Mua ngay" : "Đăng nhập để mua"}
                        </>
                      )}
                    </Button>
                  )}

                  {/* Copy link */}
                  <button
                    onClick={handleCopyLink}
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-xl border border-white/10 text-slate-300 text-sm font-medium hover:bg-white/[0.05] transition-colors"
                  >
                    <Share2 className="h-4 w-4" />
                    Copy link thanh toán
                  </button>
                </div>

                {/* ===== AUTHOR INFO ===== */}
                {product.createdByUsername && (
                  <div className="rounded-2xl border border-white/[0.06] bg-gradient-to-br from-violet-500/10 to-purple-500/10 p-5">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-violet-500/30">
                        {product.createdByUsername.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {product.createdByUsername}
                        </p>
                        <p className="text-xs text-slate-400">Người tạo</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* ===== TRUST BADGES ===== */}
                <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.14_0.025_280)] p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0">
                      <Shield className="h-4.5 w-4.5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Bảo hành {warrantyDays} ngày</p>
                      <p className="text-xs text-slate-500">Hoạt động đúng mô tả hoặc đổi/hoàn</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/15 flex items-center justify-center shrink-0">
                      <RefreshCcw className="h-4.5 w-4.5 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Hoàn tiền 100%</p>
                      <p className="text-xs text-slate-500">Nếu lỗi từ phía chúng tôi</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                      <Headphones className="h-4.5 w-4.5 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Hỗ trợ 1:1</p>
                      <p className="text-xs text-slate-500">Qua Zalo trong giờ hành chính</p>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.14_0.025_280)] p-5">
                    <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                      <Tag className="h-4 w-4 text-slate-400" /> Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {product.tags.map((tag) => (
                        <Link
                          key={tag.id}
                          href={`/products?keyword=${tag.name}`}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white/[0.05] text-slate-400 hover:bg-violet-500/10 hover:text-violet-400 border border-white/[0.06] transition-colors"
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
      {/* Checkout Modal */}
      {product && (
        <CheckoutModal
          product={product}
          isOpen={showCheckout}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </PublicLayout>
  );
}

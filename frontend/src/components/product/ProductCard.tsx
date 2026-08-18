import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import { PRODUCT_TYPE_LABELS } from "@/constants";
import { getMediaUrl, formatPrice } from "@/lib/media";
import type { ProductResponse } from "@/services/product.service";
import FavoriteButton from "@/components/product/FavoriteButton";

interface ProductCardProps {
  product: ProductResponse;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isFree = product.accessType === "FREE";
  const hasDiscount =
    product.salePrice != null &&
    product.salePrice > 0 &&
    product.salePrice < product.price;

  const discountPercent = hasDiscount
    ? Math.round((1 - product.salePrice! / product.price) * 100)
    : 0;

  // Badge colors by product type
  const typeBadgeColors: Record<string, string> = {
    CHATBOT: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    WORKFLOW: "bg-violet-500/20 text-violet-300 border-violet-500/30",
    APP: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    AI_TOOL: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    PROMPT_PACK: "bg-pink-500/20 text-pink-300 border-pink-500/30",
    COURSE: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  };

  const badgeColor =
    typeBadgeColors[product.productType] || "bg-slate-500/20 text-slate-300 border-slate-500/30";

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] hover:border-violet-500/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/5">
        {/* Thumbnail */}
        <div className="relative aspect-[4/5] bg-gradient-to-br from-[oklch(0.12_0.02_280)] to-[oklch(0.18_0.03_300)] overflow-hidden">
          {product.thumbnailUrl ? (
            <Image
              src={getMediaUrl(product.thumbnailUrl) || ""}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-5xl font-bold text-slate-600">
                {product.name.charAt(0)}
              </span>
            </div>
          )}

          {/* Top badges row */}
          <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-1.5">
            {/* Premium badge for paid products */}
            {!isFree && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25">
                Premium
              </span>
            )}

            {/* Type badge */}
            <span className={`px-2 py-0.5 text-[10px] font-medium rounded-md border ${badgeColor}`}>
              {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
            </span>
          </div>

          {/* "Mới" badge - show if created within last 7 days */}
          {isNew(product.createdAt) && (
            <div className="absolute bottom-3 left-3">
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-gradient-to-r from-orange-500 to-amber-500 text-white flex items-center gap-1">
                ✦ Mới
              </span>
            </div>
          )}

          {/* Free badge */}
          {isFree && (
            <div className="absolute top-3 right-3">
              <span className="px-2.5 py-1 text-[10px] font-bold rounded-lg bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
                FREE
              </span>
            </div>
          )}

          {/* Favorite button */}
          <div
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <FavoriteButton
              productId={product.id}
              className="w-8 h-8 rounded-lg bg-black/40 backdrop-blur-sm hover:bg-black/60"
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          {/* Title + version */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-violet-300 transition-colors leading-snug">
              {product.name}
            </h3>
            {product.version && (
              <span className="shrink-0 text-[10px] text-slate-500 flex items-center gap-0.5">
                ◎ v{product.version}
              </span>
            )}
          </div>

          {/* Description */}
          {product.shortDescription && (
            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
              {product.shortDescription}
            </p>
          )}

          {/* Footer: Stats + Price */}
          <div className="flex items-center justify-between pt-2">
            {/* Stats */}
            <div className="flex items-center gap-2 text-xs text-slate-500">
              {product.soldCount > 0 && (
                <span>{product.soldCount} đã bán</span>
              )}
              {product.rating > 0 && (
                <span className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  {product.rating}
                </span>
              )}
            </div>

            {/* Price */}
            <div className="text-right">
              {isFree ? (
                <span className="text-sm font-bold text-emerald-400">
                  Miễn phí
                </span>
              ) : hasDiscount ? (
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                    -{discountPercent}%
                  </span>
                  <span className="text-xs line-through text-slate-600">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-sm font-bold text-red-400">
                    {formatPrice(product.salePrice!)}
                  </span>
                </div>
              ) : (
                <span className="text-sm font-bold text-white">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function isNew(dateStr: string): boolean {
  const created = new Date(dateStr);
  const now = new Date();
  const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 7;
}

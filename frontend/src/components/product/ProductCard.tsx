import Link from "next/link";
import { Star, Eye } from "lucide-react";
import { ACCESS_TYPE_LABELS, PRODUCT_TYPE_LABELS } from "@/constants";
import { getMediaUrl, formatPrice } from "@/lib/media";
import type { ProductResponse } from "@/services/product.service";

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

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 hover:-translate-y-1">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-700 overflow-hidden">
          {product.thumbnailUrl ? (
            <img
              src={getMediaUrl(product.thumbnailUrl)}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-4xl font-bold text-slate-300 dark:text-slate-600">
                {product.name.charAt(0)}
              </span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-300 backdrop-blur-sm">
              {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
            </span>
          </div>

          {isFree && (
            <div className="absolute top-3 right-3">
              <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/25">
                {ACCESS_TYPE_LABELS["FREE"]}
              </span>
            </div>
          )}

          {!isFree && hasDiscount && (
            <div className="absolute top-3 right-3">
              <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-red-500 text-white shadow-lg shadow-red-500/25">
                -{discountPercent}%
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Category */}
          {product.categoryName && (
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide">
              {product.categoryName}
            </p>
          )}

          {/* Title */}
          <h3 className="text-base font-semibold text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {product.name}
          </h3>

          {/* Description */}
          {product.shortDescription && (
            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
              {product.shortDescription}
            </p>
          )}

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {product.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag.id}
                  className="px-2 py-0.5 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}

          {/* Footer: Price + Stats */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            {/* Price */}
            <div>
              {isFree ? (
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  {ACCESS_TYPE_LABELS["FREE"]}
                </span>
              ) : hasDiscount ? (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                    {formatPrice(product.salePrice!)}
                  </span>
                  <span className="text-sm line-through text-slate-400">
                    {formatPrice(product.price)}
                  </span>
                </div>
              ) : (
                <span className="text-lg font-bold text-slate-900 dark:text-white">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-3 text-xs text-slate-400">
              {product.rating > 0 && (
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {product.rating}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {product.viewCount}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import productService, { type ReviewResponse, type PageResponse } from "@/services/product.service";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Star, MessageSquare, ThumbsUp, Pencil, Trash2, Send, ChevronLeft, ChevronRight, Loader2
} from "lucide-react";

interface ProductReviewsProps {
  productId: number;
  hasAccess: boolean; // only purchased users can review
  initialRating?: number;
  initialReviewCount?: number;
}

function StarRating({
  value,
  onChange,
  readOnly = false,
  size = "md",
}: {
  value: number;
  onChange?: (v: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const [hovered, setHovered] = useState(0);
  const sizeClass = size === "sm" ? "h-3.5 w-3.5" : size === "lg" ? "h-6 w-6" : "h-5 w-5";

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          className={readOnly ? "cursor-default" : "cursor-pointer transition-transform hover:scale-110"}
          aria-label={`${star} sao`}
        >
          <Star
            className={`${sizeClass} transition-colors ${
              star <= (hovered || value)
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-slate-600"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewCard({
  review,
  currentUserId,
  onEdit,
  onDelete,
}: {
  review: ReviewResponse;
  currentUserId?: number;
  onEdit: (review: ReviewResponse) => void;
  onDelete: (reviewId: number) => void;
}) {
  const isOwner = currentUserId === review.userId;
  const initials = review.username.slice(0, 2).toUpperCase();

  return (
    <div className="group rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-5 space-y-3 transition-colors hover:border-white/10">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {initials}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{review.username}</p>
            <p className="text-xs text-slate-500">
              {new Intl.DateTimeFormat("vi-VN", {
                day: "2-digit", month: "2-digit", year: "numeric"
              }).format(new Date(review.createdAt))}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StarRating value={review.rating} readOnly size="sm" />
          {isOwner && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onEdit(review)}
                className="p-1.5 rounded-lg hover:bg-white/[0.06] text-slate-500 hover:text-violet-400 transition-colors"
                title="Sửa đánh giá"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(review.id)}
                className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                title="Xóa đánh giá"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Comment */}
      {review.comment && (
        <p className="text-sm text-slate-300 leading-relaxed pl-[52px]">{review.comment}</p>
      )}
    </div>
  );
}

export default function ProductReviews({
  productId,
  hasAccess,
  initialRating = 0,
  initialReviewCount = 0,
}: ProductReviewsProps) {
  const { user, isAuthenticated } = useAuth();

  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<ReviewResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewResponse | null>(null);

  // Rating display
  const [avgRating] = useState(initialRating);
  const [reviewCount, setReviewCount] = useState(initialReviewCount);

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productService.getProductReviews(productId, page, 5);
      setReviews(data.content);
      setPageData(data);
      setReviewCount(data.totalElements);
    } catch {
      // silent
    } finally {
      setIsLoading(false);
    }
  }, [productId, page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleStartEdit = (review: ReviewResponse) => {
    setEditingReview(review);
    setRating(review.rating);
    setComment(review.comment || "");
    document.getElementById("review-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setRating(5);
    setComment("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để đánh giá!");
      return;
    }
    if (!hasAccess) {
      toast.error("Chỉ người đã mua sản phẩm mới có thể đánh giá!");
      return;
    }
    if (rating === 0) {
      toast.error("Vui lòng chọn số sao!");
      return;
    }

    setSubmitting(true);
    try {
      if (editingReview) {
        await productService.updateReview(editingReview.id, rating, comment);
        toast.success("Đã cập nhật đánh giá!");
      } else {
        await productService.createReview(productId, rating, comment);
        toast.success("Cảm ơn bạn đã đánh giá sản phẩm! 🎉");
      }
      setEditingReview(null);
      setRating(5);
      setComment("");
      setPage(0);
      fetchReviews();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { message?: string } } };
      if (axiosErr.response?.status === 409) {
        toast.error("Bạn đã đánh giá sản phẩm này rồi. Hãy chỉnh sửa đánh giá cũ.");
      } else if (axiosErr.response?.status === 403) {
        toast.error("Chỉ người đã mua sản phẩm mới có thể đánh giá!");
      } else {
        toast.error(axiosErr.response?.data?.message || "Không thể gửi đánh giá. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!confirm("Bạn có chắc muốn xóa đánh giá này?")) return;
    try {
      await productService.deleteReview(reviewId);
      toast.success("Đã xóa đánh giá");
      fetchReviews();
    } catch {
      toast.error("Không thể xóa đánh giá");
    }
  };

  // Check if current user already has a review in this page
  const myReview = user
    ? reviews.find((r) => r.userId === user.id)
    : null;
  const canReview = isAuthenticated && hasAccess && !myReview;
  const canShowForm = isAuthenticated && hasAccess;

  return (
    <section id="reviews" className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-white/[0.06]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
              <MessageSquare className="h-4.5 w-4.5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Đánh giá từ người dùng
              </h2>
              <p className="text-xs text-slate-500">{reviewCount} đánh giá</p>
            </div>
          </div>

          {/* Avg rating badge */}
          {avgRating > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/15">
              <div className="text-center">
                <span className="text-2xl font-bold text-amber-400">
                  {Number(avgRating).toFixed(1)}
                </span>
                <span className="text-xs text-amber-400/60">/5</span>
              </div>
              <div>
                <StarRating value={Math.round(avgRating)} readOnly size="sm" />
                <p className="text-xs text-slate-500 mt-0.5">{reviewCount} đánh giá</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Review Form */}
        {canShowForm && (
          <div id="review-form" className="rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-purple-500/5 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <ThumbsUp className="h-4 w-4 text-violet-400" />
                {editingReview ? "Chỉnh sửa đánh giá" : canReview ? "Viết đánh giá của bạn" : "Đánh giá của bạn"}
              </h3>
              {editingReview && (
                <button
                  onClick={handleCancelEdit}
                  className="text-xs text-slate-500 hover:text-white transition-colors"
                >
                  Hủy chỉnh sửa
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Star picker */}
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500">Đánh giá sao *</p>
                <StarRating value={rating} onChange={setRating} size="lg" />
              </div>

              {/* Comment */}
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500">Nhận xét (tùy chọn)</p>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                  className="w-full rounded-xl bg-white/[0.04] border border-white/[0.08] focus:border-violet-500/50 focus:outline-none text-sm text-white placeholder:text-slate-600 px-4 py-3 resize-none transition-colors"
                />
                <p className="text-xs text-slate-600 text-right">{comment.length}/500</p>
              </div>

              <Button
                type="submit"
                disabled={submitting || rating === 0}
                className="gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {submitting ? "Đang gửi..." : editingReview ? "Cập nhật" : "Gửi đánh giá"}
              </Button>
            </form>
          </div>
        )}

        {/* If not purchased - prompt to buy */}
        {!hasAccess && !isAuthenticated && (
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-center">
            <p className="text-sm text-slate-500">
              <span className="text-white">Đăng nhập</span> và{" "}
              <span className="text-white">mua sản phẩm</span> để có thể viết đánh giá
            </p>
          </div>
        )}

        {/* Reviews list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-6 w-6 text-violet-400 animate-spin" />
          </div>
        ) : reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                currentUserId={user?.id}
                onEdit={handleStartEdit}
                onDelete={handleDelete}
              />
            ))}

            {/* Pagination */}
            {pageData && pageData.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-500">
                  Trang {page + 1} / {pageData.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pageData.first}
                    onClick={() => setPage((p) => p - 1)}
                    className="gap-1 rounded-lg border-white/10 text-slate-300 hover:bg-white/[0.05] text-xs"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pageData.last}
                    onClick={() => setPage((p) => p + 1)}
                    className="gap-1 rounded-lg border-white/10 text-slate-300 hover:bg-white/[0.05] text-xs"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-10 space-y-2">
            <Star className="h-10 w-10 text-slate-700 mx-auto" />
            <p className="text-slate-500 text-sm">Chưa có đánh giá nào</p>
            {hasAccess && (
              <p className="text-xs text-slate-600">
                Hãy là người đầu tiên đánh giá sản phẩm này!
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

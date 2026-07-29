"use client";

import { useEffect, useState, useCallback } from "react";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

interface ReviewItem {
  id: number;
  productId: number;
  productName: string;
  userId: number;
  username: string;
  rating: number;
  comment: string;
  status: string;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400",
  APPROVED: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400",
  REJECTED: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400",
};

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(d));

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get(`/admin/reviews?page=${page}&size=15&sort=createdAt,desc`);
      setReviews(data.content);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const handleStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/admin/reviews/${id}/status`, { status });
      fetchReviews();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        <Star className="h-6 w-6 text-amber-500" /> Quản lý đánh giá
      </h1>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <th className="text-left px-4 py-3 font-medium text-slate-500">Sản phẩm</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Người đánh giá</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Điểm</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 hidden md:table-cell">Nội dung</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Trạng thái</th>
              <th className="text-right px-4 py-3 font-medium text-slate-500">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? [...Array(5)].map((_, i) => (
              <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
                {[...Array(6)].map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" /></td>)}
              </tr>
            )) : reviews.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-16 text-center text-slate-400">Chưa có đánh giá</td></tr>
            ) : reviews.map((r) => (
              <tr key={r.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-white max-w-[200px] truncate">{r.productName}</td>
                <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{r.username}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200 dark:text-slate-700"}`} />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-slate-500 dark:text-slate-400 max-w-[250px] truncate">{r.comment || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${STATUS_STYLES[r.status] || ""}`}>{r.status}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex gap-1 justify-end">
                    {r.status !== "APPROVED" && (
                      <Button size="sm" variant="ghost" onClick={() => handleStatus(r.id, "APPROVED")} className="text-xs text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 h-7 px-2">Duyệt</Button>
                    )}
                    {r.status !== "REJECTED" && (
                      <Button size="sm" variant="ghost" onClick={() => handleStatus(r.id, "REJECTED")} className="text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 h-7 px-2">Từ chối</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800">
            <span className="text-sm text-slate-500">Trang {page + 1} / {totalPages}</span>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

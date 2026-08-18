"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import workflowService, { type WorkflowJob, resolveVideoUrl } from "@/services/workflow.service";
import {
  Video, Loader2, CheckCircle, XCircle, Clock,
  ChevronLeft, ChevronRight, Play, Download, Cpu, AlertTriangle, RotateCcw,
} from "lucide-react";

const STATUS_CONFIG: Record<string, { label: string; icon: React.ReactNode; className: string }> = {
  QUEUED: { label: "Đang chờ", icon: <Clock className="h-3.5 w-3.5" />, className: "bg-amber-500/15 text-amber-400" },
  RUNNING: { label: "Đang xử lý", icon: <Loader2 className="h-3.5 w-3.5 animate-spin" />, className: "bg-violet-500/15 text-violet-400" },
  COMPLETED: { label: "Hoàn thành", icon: <CheckCircle className="h-3.5 w-3.5" />, className: "bg-emerald-500/15 text-emerald-400" },
  FAILED: { label: "Thất bại", icon: <XCircle className="h-3.5 w-3.5" />, className: "bg-red-500/15 text-red-400" },
  CANCELLED: { label: "Đã hủy", icon: <XCircle className="h-3.5 w-3.5" />, className: "bg-slate-500/15 text-slate-400" },
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(date));

export default function WorkflowHistoryPage() {
  const [jobs, setJobs] = useState<WorkflowJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // Fix #6: thêm error state để hiển thị thông báo lỗi thân thiện cho user
  const [error, setError] = useState<string>("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError("");
      try {
        const data = await workflowService.getJobs(page);
        setJobs(data.content);
        setTotalPages(data.totalPages);
      } catch {
        // Fix #6: hiển thị lỗi cho user thay vì bỏ qua hoàn toàn
        setError("Không thể tải lịch sử workflow. Vui lòng thử lại.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [page]);

  // Fix #8: dùng resolveVideoUrl từ service thay vì duplicate logic ở đây

  return (
    <PublicLayout>
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Cpu className="h-6 w-6 text-violet-400" />
            Lịch sử Workflow
          </h1>
          <Link href="/workflows">
            <Button className="gap-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm">
              <Play className="h-4 w-4" /> Tạo video mới
            </Button>
          </Link>
        </div>

        {/* Fix #6: Hiển thị lỗi thân thiện khi API thất bại */}
        {error ? (
          <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-red-500/20 bg-red-900/10">
            <AlertTriangle className="h-8 w-8 text-red-400 mb-3" />
            <p className="text-slate-300 text-sm mb-4">{error}</p>
            <Button
              onClick={() => setPage(0)}
              variant="outline"
              className="gap-2 border-white/10 text-slate-300 hover:bg-white/[0.05] text-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Thử lại
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16">
            <Video className="h-16 w-16 text-slate-700 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-400 mb-2">Chưa có workflow nào</h3>
            <Link href="/workflows">
              <Button className="mt-4 gap-2 bg-violet-600 hover:bg-violet-700 rounded-xl">
                <Play className="h-4 w-4" /> Bắt đầu tạo video
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => {
              const statusConfig = STATUS_CONFIG[job.status] || STATUS_CONFIG.QUEUED;
              return (
                <div
                  key={job.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                >
                  {/* Thumbnail / icon */}
                  <div className="w-16 h-16 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0">
                    {job.status === "COMPLETED" && job.outputVideoUrl ? (
                      <video
                        src={resolveVideoUrl(job.outputVideoUrl)}
                        className="w-full h-full object-cover rounded-lg"
                        muted
                      />
                    ) : (
                      <Video className="h-6 w-6 text-slate-600" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white">Job #{job.id}</p>
                    <p className="text-xs text-slate-500">{formatDate(job.createdAt)}</p>
                    {job.status === "RUNNING" && (
                      <div className="mt-1 w-full h-1 rounded-full bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-violet-500 transition-all"
                          style={{ width: `${job.progress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Status */}
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${statusConfig.className}`}>
                    {statusConfig.icon} {statusConfig.label}
                  </span>

                  {/* Download */}
                  {job.status === "COMPLETED" && job.outputVideoUrl && (
                    <a
                      href={resolveVideoUrl(job.outputVideoUrl)}
                      download
                      className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/25 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                </div>
              );
            })}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage(p => p - 1)}
                  className="rounded-lg border-white/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-3 py-1.5 text-sm text-slate-400">
                  {page + 1} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage(p => p + 1)}
                  className="rounded-lg border-white/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </main>
    </PublicLayout>
  );
}

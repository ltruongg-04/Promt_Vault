"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import workflowService, { type WorkflowJob, type PageResponse, resolveVideoUrl } from "@/services/workflow.service";
import {
  Video, Play, CheckCircle, XCircle, Clock,
  ArrowRight, Download, Filter, RotateCcw, SearchX, AlertTriangle,
} from "lucide-react";
import { format } from "date-fns";

const STATUS_FILTERS = [
  { id: "ALL", label: "Tất cả" },
  { id: "COMPLETED", label: "Thành công" },
  { id: "QUEUED", label: "Đang chờ" },
  { id: "RUNNING", label: "Đang xử lý" },
  { id: "FAILED", label: "Thất bại" },
  { id: "CANCELLED", label: "Đã hủy" },
];

// Fix #9: Map templateName từ API → label hiển thị thân thiện.
// Dùng Record thay vì hardcode string trong JSX để dễ bảo trì khi backend thêm template mới.
const TEMPLATE_LABELS: Record<string, string> = {
  "product-ad-video": "Video Quảng Cáo",
};
const getTemplateLabel = (name: string) => TEMPLATE_LABELS[name] ?? name;

export default function WorkflowHistoryPage() {
  const [jobs, setJobs] = useState<WorkflowJob[]>([]);
  const [pageData, setPageData] = useState<PageResponse<WorkflowJob> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Fix #6: thêm error state để hiển thị thông báo lỗi thân thiện cho user
  const [error, setError] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Fix #5: truyền statusFilter vào API để filter phía server,
  // tránh load toàn bộ records rồi filter phía client (không scalable)
  const loadJobs = useCallback(async (page = 0, status = "ALL") => {
    setIsLoading(true);
    setError("");
    try {
      const data = await workflowService.getJobs(page, 20, status);
      setPageData(data);
      setJobs(data.content);
    } catch {
      // Fix #6: hiển thị lỗi cho user thay vì chỉ console.error
      setError("Không thể tải lịch sử video. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs(0, statusFilter);
  }, [loadJobs, statusFilter]);

  const handleFilterChange = (newStatus: string) => {
    setStatusFilter(newStatus);
    // statusFilter thay đổi → useEffect tự gọi loadJobs lại từ page 0
  };

  return (
    <PublicLayout>
      <main className="flex-1 max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-1">
              <Video className="h-6 w-6 text-violet-400" />
              Lịch sử tạo Video
            </h1>
            <p className="text-sm text-slate-400">Danh sách các video AI bạn đã tạo</p>
          </div>
          <Link href="/workflows">
            <Button className="bg-white/10 hover:bg-white/20 text-white border-none rounded-xl h-10 px-4">
              Tạo video mới
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 mb-8 bg-white/[0.02] p-2 rounded-xl border border-white/[0.06]">
          <Filter className="h-4 w-4 text-slate-400 ml-2 mr-1" />
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => handleFilterChange(f.id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === f.id
                  ? "bg-violet-600 text-white"
                  : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Fix #6: Hiển thị lỗi thân thiện với nút "Thử lại" */}
        {error ? (
          <div className="flex flex-col items-center justify-center py-20 rounded-2xl border border-red-500/20 bg-red-900/10">
            <AlertTriangle className="h-10 w-10 text-red-400 mb-4" />
            <p className="text-slate-300 mb-4">{error}</p>
            <Button
              onClick={() => loadJobs(0, statusFilter)}
              variant="outline"
              className="gap-2 border-white/10 text-slate-300 hover:bg-white/[0.05]"
            >
              <RotateCcw className="h-4 w-4" /> Thử lại
            </Button>
          </div>
        ) : isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Clock className="h-8 w-8 animate-spin mb-4 text-violet-500" />
            <p>Đang tải lịch sử...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
            <SearchX className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-300 mb-2">Không tìm thấy video nào</h3>
            <p className="text-sm text-slate-500 mb-6">
              {statusFilter === "ALL"
                ? "Bạn chưa tạo video AI nào. Hãy thử ngay bây giờ!"
                : "Không có video nào khớp với bộ lọc trạng thái này."}
            </p>
            {statusFilter === "ALL" && (
              <Link href="/workflows">
                <Button className="bg-violet-600 hover:bg-violet-700 text-white rounded-xl">
                  Khám phá Workflow
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job) => (
              // Fix #8: truyền resolveVideoUrl từ service thay vì local helper
              // Fix #9: getTemplateLabel xử lý mapping templateName → label
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pageData && pageData.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              disabled={pageData.number === 0}
              onClick={() => loadJobs(pageData.number - 1, statusFilter)}
              className="rounded-lg border-white/10"
            >
              Trước
            </Button>
            <span className="px-3 py-1.5 text-sm text-slate-400">
              {pageData.number + 1} / {pageData.totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={pageData.number >= pageData.totalPages - 1}
              onClick={() => loadJobs(pageData.number + 1, statusFilter)}
              className="rounded-lg border-white/10"
            >
              Tiếp
            </Button>
          </div>
        )}
      </main>
    </PublicLayout>
  );
}

function JobCard({ job }: { job: WorkflowJob }) {
  const isProcessing = job.status === "QUEUED" || job.status === "RUNNING";

  return (
    <div className="group rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden flex flex-col hover:border-violet-500/30 transition-colors">
      {/* Thumbnail area */}
      <div className="aspect-video bg-black relative flex items-center justify-center overflow-hidden border-b border-white/[0.06]">
        {job.status === "COMPLETED" && job.outputVideoUrl ? (
          <>
            <video
              src={resolveVideoUrl(job.outputVideoUrl)}
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
              muted loop playsInline
              onMouseEnter={(e) => e.currentTarget.play()}
              onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
              <Play className="h-10 w-10 text-white/90" />
            </div>
          </>
        ) : isProcessing ? (
          <div className="text-center w-full px-6">
            <Clock className="h-8 w-8 animate-spin text-violet-400 mx-auto mb-3" />
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-violet-500 transition-all duration-500"
                style={{ width: `${job.progress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 mt-2">{job.progress}%</p>
          </div>
        ) : (
          <XCircle className="h-10 w-10 text-red-500/40" />
        )}

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium uppercase tracking-wider backdrop-blur-md ${
            isProcessing ? "bg-violet-500/80 text-white" :
            job.status === "COMPLETED" ? "bg-emerald-500/80 text-white" :
            "bg-red-500/80 text-white"
          }`}>
            {job.status === "COMPLETED" && <CheckCircle className="h-3 w-3" />}
            {job.status}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Fix #9: dùng getTemplateLabel thay vì hardcode string so sánh */}
        <h3 className="font-semibold text-white mb-1 truncate text-lg">
          {getTemplateLabel(job.templateName)}
        </h3>
        <p className="text-xs text-slate-500 mb-4 font-mono">
          Job #{job.id} • {format(new Date(job.createdAt), "dd/MM/yyyy HH:mm")}
        </p>

        <div className="mt-auto pt-4 border-t border-white/[0.04] flex items-center gap-2">
          {job.status === "COMPLETED" && job.outputVideoUrl ? (
            <>
              <Link href={`/workflows/${job.templateName}`} className="flex-1">
                <Button variant="secondary" className="w-full h-9 text-xs gap-1.5 bg-white/5 hover:bg-white/10 text-slate-300">
                  <RotateCcw className="h-3.5 w-3.5" /> Tạo lại
                </Button>
              </Link>
              <a href={resolveVideoUrl(job.outputVideoUrl)} download className="flex-1">
                <Button className="w-full h-9 text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Download className="h-3.5 w-3.5" /> Tải về
                </Button>
              </a>
            </>
          ) : (
            <Link href={`/workflows/${job.templateName}`} className="w-full">
              <Button className="w-full h-9 text-xs gap-2 bg-white/10 hover:bg-white/20 text-white">
                Mở Workflow <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import workflowService, { type WorkflowJob, resolveVideoUrl } from "@/services/workflow.service";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import {
  Upload, X, ImageIcon, Video, Loader2, CheckCircle,
  XCircle, Play, Download, ArrowLeft, Sparkles, Cpu,
  RotateCcw,
} from "lucide-react";

export default function WorkflowRunnerPage() {
  const params = useParams();
  const router = useRouter();
  const templateId = params.templateId as string;
  const { isAuthenticated } = useAuth();

  const [productImage, setProductImage] = useState<File | null>(null);
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [productPreview, setProductPreview] = useState<string>("");
  const [modelPreview, setModelPreview] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentJob, setCurrentJob] = useState<WorkflowJob | null>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

  // Fix #1: Tách thành 3 effect riêng biệt:
  // - pollRef cleanup chỉ chạy khi unmount (dependency array rỗng)
  // - preview cleanup chạy đúng lúc tương ứng với từng preview
  // Nếu gộp chung, mỗi lần preview thay đổi effect cleanup cũ chạy
  // → clearInterval sớm khi polling vẫn đang cần thiết (memory leak + race condition)
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (productPreview) URL.revokeObjectURL(productPreview);
    };
  }, [productPreview]);

  useEffect(() => {
    return () => {
      if (modelPreview) URL.revokeObjectURL(modelPreview);
    };
  }, [modelPreview]);

  const handleFileSelect = (type: "product" | "model") => (e: React.ChangeEvent<HTMLInputElement> | { target: { files: FileList } }) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Vui lòng chọn file ảnh (PNG, JPG)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File ảnh không quá 10MB");
      return;
    }

    const preview = URL.createObjectURL(file);
    if (type === "product") {
      if (productPreview) URL.revokeObjectURL(productPreview);
      setProductImage(file);
      setProductPreview(preview);
    } else {
      if (modelPreview) URL.revokeObjectURL(modelPreview);
      setModelImage(file);
      setModelPreview(preview);
    }
  };

  const removeFile = (type: "product" | "model") => {
    if (type === "product") {
      if (productPreview) URL.revokeObjectURL(productPreview);
      setProductImage(null);
      setProductPreview("");
    } else {
      if (modelPreview) URL.revokeObjectURL(modelPreview);
      setModelImage(null);
      setModelPreview("");
    }
  };

  // Fix #4: Thêm MAX_POLL_DURATION để tránh polling vô hạn khi backend treo.
  // Sau 10 phút mà job chưa xong, tự dừng và thông báo cho user.
  const MAX_POLL_DURATION = 10 * 60 * 1000; // 10 phút

  const startPolling = useCallback((jobId: number) => {
    const pollStartTime = Date.now();

    pollRef.current = setInterval(async () => {
      // Kiểm tra timeout trước khi gọi API
      if (Date.now() - pollStartTime > MAX_POLL_DURATION) {
        if (pollRef.current) clearInterval(pollRef.current);
        toast.error("Quá thời gian chờ (10 phút). Vui lòng kiểm tra lại trong Lịch sử.");
        return;
      }

      try {
        const job = await workflowService.getJob(jobId);
        setCurrentJob(job);

        if (job.status === "COMPLETED" || job.status === "FAILED" || job.status === "CANCELLED") {
          if (pollRef.current) clearInterval(pollRef.current);
          if (job.status === "COMPLETED") {
            toast.success("Video đã tạo xong!");
          } else if (job.status === "FAILED") {
            toast.error("Tạo video thất bại: " + (job.errorMessage || "Lỗi không xác định"));
          }
        }
      } catch {
        // Bỏ qua lỗi polling đơn lẻ, không dừng interval
      }
    }, 3000);
  }, [MAX_POLL_DURATION]);

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      toast.info("Vui lòng đăng nhập để sử dụng workflow");
      router.push(`/login?callbackUrl=/workflows/${templateId}`);
      return;
    }

    if (!productImage) {
      toast.error("Vui lòng upload ảnh sản phẩm");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await workflowService.runWorkflow(
        templateId,
        productImage,
        modelImage || undefined
      );

      setCurrentJob({
        id: result.jobId,
        templateName: templateId,
        status: "QUEUED",
        progress: 0,
        outputVideoUrl: null,
        outputThumbnailUrl: null,
        errorMessage: null,
        startedAt: null,
        completedAt: null,
        cancelledAt: null,
        createdAt: new Date().toISOString(),
      });

      toast.success("Đã gửi yêu cầu tạo video!");
      startPolling(result.jobId);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        || "Không thể tạo video. Vui lòng thử lại.";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    setCurrentJob(null);
    removeFile("product");
    removeFile("model");
  };

  // Fix #8: Dùng resolveVideoUrl từ service thay vì duplicate logic ở đây

  return (
    <PublicLayout>
      <main className="flex-1 max-w-4xl mx-auto px-4 py-8">
        {/* Back button */}
        <button
          onClick={() => router.push("/workflows")}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: Upload zone */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-1">
                <Sparkles className="h-6 w-6 text-violet-400" />
                Tạo Video Quảng Cáo
              </h1>
              <p className="text-sm text-slate-400">Upload ảnh để AI tạo video cho bạn</p>
            </div>

            {/* Product image upload */}
            <UploadZone
              label="Ảnh sản phẩm"
              sublabel="PNG hoặc JPG, tối đa 10MB"
              required
              preview={productPreview}
              onFileSelect={handleFileSelect("product")}
              onRemove={() => removeFile("product")}
              disabled={!!currentJob}
            />

            {/* Model image upload */}
            <UploadZone
              label="Ảnh người mẫu"
              sublabel="Tùy chọn — AI sẽ kết hợp với sản phẩm"
              preview={modelPreview}
              onFileSelect={handleFileSelect("model")}
              onRemove={() => removeFile("model")}
              disabled={!!currentJob}
            />

            {/* Submit button */}
            {!currentJob && (
              <Button
                onClick={handleSubmit}
                disabled={!productImage || isSubmitting}
                className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white shadow-lg shadow-violet-500/25 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Đang gửi...</>
                ) : (
                  <><Cpu className="mr-2 h-5 w-5" /> Tạo Video</>
                )}
              </Button>
            )}
          </div>

          {/* Right: Job status / result */}
          <div className="space-y-6">
            {currentJob ? (
              <JobStatusPanel job={currentJob} onReset={handleReset} getVideoUrl={resolveVideoUrl} />
            ) : (
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-8 text-center">
                <Video className="h-16 w-16 text-slate-700 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-400 mb-2">Kết quả sẽ hiển thị ở đây</h3>
                <p className="text-sm text-slate-600">Upload ảnh và bấm &quot;Tạo Video&quot; để bắt đầu</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}

// === Upload Zone Component ===
function UploadZone({
  label, sublabel, required, preview, onFileSelect, onRemove, disabled,
}: {
  label: string; sublabel: string; required?: boolean;
  preview: string; onFileSelect: (e: React.ChangeEvent<HTMLInputElement> | { target: { files: FileList } }) => void;
  onRemove: () => void; disabled?: boolean;
}) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || !e.dataTransfer.files?.length) return;
    
    // Simulate input change event format
    onFileSelect({ target: { files: e.dataTransfer.files } } as unknown as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-white mb-2">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {preview ? (
        <div className="relative rounded-xl overflow-hidden border border-white/[0.08] bg-white/[0.02]">
          <img src={preview} alt={label} className="w-full h-48 object-cover" />
          {!disabled && (
            <button
              onClick={onRemove}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-red-600 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ) : (
        <label 
          className={`flex flex-col items-center justify-center w-full h-40 rounded-xl border-2 border-dashed transition-all duration-200 ${
            disabled 
              ? "opacity-50 cursor-not-allowed border-white/[0.08] bg-white/[0.02]" 
              : isDragging
                ? "border-violet-500 bg-violet-500/10 cursor-pointer"
                : "border-white/[0.08] bg-white/[0.02] cursor-pointer hover:bg-white/[0.04] hover:border-violet-500/30"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className={`h-8 w-8 mb-2 transition-colors ${isDragging ? "text-violet-400" : "text-slate-600"}`} />
          <span className={`text-sm mb-1 font-medium ${isDragging ? "text-violet-300" : "text-slate-300"}`}>
            {isDragging ? "Thả ảnh vào đây" : "Kéo thả hoặc click để chọn"}
          </span>
          <span className="text-xs text-slate-500">{sublabel}</span>
          <input type="file" accept="image/*" onChange={onFileSelect} className="hidden" disabled={disabled} />
        </label>
      )}
    </div>
  );
}

// === Job Status Panel ===
function JobStatusPanel({
  job, onReset, getVideoUrl,
}: {
  job: WorkflowJob; onReset: () => void;
  getVideoUrl: (url: string) => string;
}) {
  const isProcessing = job.status === "QUEUED" || job.status === "RUNNING";

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between">
        <h3 className="font-medium text-white flex items-center gap-2">
          {isProcessing && <Loader2 className="h-4 w-4 animate-spin text-violet-400" />}
          {job.status === "COMPLETED" && <CheckCircle className="h-4 w-4 text-emerald-400" />}
          {job.status === "FAILED" && <XCircle className="h-4 w-4 text-red-400" />}
          {job.status === "CANCELLED" && <XCircle className="h-4 w-4 text-slate-400" />}
          Job #{job.id}
        </h3>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
          isProcessing ? "bg-violet-500/15 text-violet-400" :
          job.status === "COMPLETED" ? "bg-emerald-500/15 text-emerald-400" :
          "bg-red-500/15 text-red-400"
        }`}>
          {job.status === "QUEUED" ? "Đang chờ" :
           job.status === "RUNNING" ? "Đang xử lý" :
           job.status === "COMPLETED" ? "Hoàn thành" :
           job.status === "FAILED" ? "Thất bại" : "Đã hủy"}
        </span>
      </div>

      {/* Progress */}
      {isProcessing && (
        <div className="px-5 py-4">
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Tiến trình</span>
            <span>{job.progress}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500 transition-all duration-500"
              style={{ width: `${job.progress}%` }}
            />
          </div>
          <p className="text-xs text-slate-600 mt-2">
            {job.status === "QUEUED" ? "Đang chờ ComfyUI xử lý..." : "AI đang tạo video của bạn..."}
          </p>
        </div>
      )}

      {/* Result video */}
      {job.status === "COMPLETED" && job.outputVideoUrl && (
        <div className="p-5 space-y-4">
          <video
            src={getVideoUrl(job.outputVideoUrl)}
            controls
            className="w-full rounded-xl bg-black"
            autoPlay
            muted
          />
          <a
            href={getVideoUrl(job.outputVideoUrl)}
            download
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors"
          >
            <Download className="h-4 w-4" /> Tải video
          </a>
        </div>
      )}

      {/* Error */}
      {job.status === "FAILED" && (
        <div className="p-5">
          <p className="text-sm text-red-400 bg-red-900/20 border border-red-500/20 rounded-lg p-3">
            {job.errorMessage || "Có lỗi xảy ra khi tạo video"}
          </p>
        </div>
      )}

      {/* Reset button */}
      {!isProcessing && (
        <div className="px-5 py-4 border-t border-white/[0.06]">
          <Button
            onClick={onReset}
            variant="outline"
            className="w-full gap-2 rounded-xl border-white/10 text-slate-300 hover:bg-white/[0.05]"
          >
            <RotateCcw className="h-4 w-4" /> Tạo video mới
          </Button>
        </div>
      )}
    </div>
  );
}

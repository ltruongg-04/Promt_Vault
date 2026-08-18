"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import libraryService, { type LibraryProduct, type ProductResourceItem } from "@/services/library.service";
import {
  ArrowLeft, FolderOpen, Download, FileText, Video, Image, ExternalLink, Lock, Clock,
  CheckCircle, Upload, Layers, Star, ChevronRight, Zap, Cpu,
} from "lucide-react";
import { ACCESS_TYPE_LABELS } from "@/constants";
import React from "react";

const RESOURCE_ICONS: Record<string, React.ReactNode> = {
  FILE: <FileText className="h-5 w-5" />,
  VIDEO: <Video className="h-5 w-5" />,
  IMAGE: <Image className="h-5 w-5" />,
  LINK: <ExternalLink className="h-5 w-5" />,
};

const RESOURCE_COLORS: Record<string, string> = {
  FILE: "text-blue-400 bg-blue-500/15",
  VIDEO: "text-violet-400 bg-violet-500/15",
  IMAGE: "text-emerald-400 bg-emerald-500/15",
  LINK: "text-amber-400 bg-amber-500/15",
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date));

const STEP_ICONS = [Upload, Layers, Cpu, Zap, CheckCircle, Download, Star];

export default function LibraryProductPage() {
  const params = useParams();
  const productId = Number(params.productId);

  const [product, setProduct] = useState<LibraryProduct | null>(null);
  const [resources, setResources] = useState<ProductResourceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) return;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [prod, res] = await Promise.all([
          libraryService.getProduct(productId),
          libraryService.getResources(productId),
        ]);
        setProduct(prod);
        setResources(res);
      } catch (err: unknown) {
        if (err && typeof err === "object" && "response" in err) {
          const axiosErr = err as { response?: { status?: number } };
          if (axiosErr.response?.status === 403) {
            setError("Bạn chưa có quyền truy cập sản phẩm này");
          } else {
            setError("Không thể tải sản phẩm");
          }
        } else {
          setError("Không thể tải sản phẩm");
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [productId]);

  if (isLoading) {
    return (
      <PublicLayout>
        <main className="flex-1 mx-auto max-w-3xl px-4 py-8 w-full">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-white/[0.06] rounded" />
            <div className="h-48 bg-white/[0.06] rounded-2xl" />
            <div className="h-32 bg-white/[0.06] rounded-2xl" />
          </div>
        </main>
      </PublicLayout>
    );
  }

  if (error) {
    return (
      <PublicLayout>
        <main className="flex-1 flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4 px-4">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
              <Lock className="h-8 w-8 text-red-400" />
            </div>
            <p className="text-lg font-semibold text-white">{error}</p>
            <p className="text-sm text-slate-500">Bạn cần mua sản phẩm để truy cập tài nguyên này.</p>
            <div className="flex gap-3 justify-center">
              <Link href="/account/library">
                <Button variant="outline" className="gap-2 rounded-xl border-white/10 text-slate-300 hover:bg-white/[0.05]">
                  <ArrowLeft className="h-4 w-4" /> Quay lại thư viện
                </Button>
              </Link>
              <Link href="/products">
                <Button className="gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white">
                  Xem sản phẩm <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </PublicLayout>
    );
  }

  const productData = product as unknown as Record<string, string[]>;
  const workflowSteps = productData?.workflowSteps || [];
  const inputRequirements = productData?.inputRequirements || [];
  const outputFormats = productData?.outputFormats || [];
  const hasGuide = workflowSteps.length > 0 || inputRequirements.length > 0 || outputFormats.length > 0;
  const productSlug = (productData as unknown as Record<string, string>)?.slug || String(productId);

  return (
    <PublicLayout>
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">

          {/* Back */}
          <Link href="/account/library">
            <Button variant="ghost" size="sm" className="gap-1.5 text-slate-500 hover:text-white hover:bg-white/[0.05] rounded-xl">
              <ArrowLeft className="h-4 w-4" /> Quay lại thư viện
            </Button>
          </Link>

          {/* ===== PRODUCT INFO CARD ===== */}
          <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-6">
            <div className="flex items-start gap-4">
              {product?.thumbnailUrl ? (
                <img
                  src={product.thumbnailUrl}
                  alt={product.name}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0 ring-2 ring-white/[0.06]"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center flex-shrink-0">
                  <FolderOpen className="h-8 w-8 text-violet-400" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <h1 className="text-xl font-bold text-white leading-tight">{product?.name}</h1>
                <div className="flex flex-wrap gap-2 text-xs">
                  {product?.version && (
                    <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-400 border border-white/[0.06]">
                      v{product.version}
                    </span>
                  )}
                  {product?.accessType && (
                    <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400 border border-violet-500/20">
                      {ACCESS_TYPE_LABELS[product.accessType] || product.accessType}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> Đã kích hoạt
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  {product?.startedAt && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Kích hoạt: {formatDate(product.startedAt)}
                    </span>
                  )}
                  {product?.expiredAt && (
                    <span className="flex items-center gap-1 text-amber-500">
                      <Clock className="h-3 w-3" />
                      Hết hạn: {formatDate(product.expiredAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ===== RESOURCES ===== */}
          <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] overflow-hidden">
            <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 flex items-center justify-center">
                <Download className="h-4 w-4 text-blue-400" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Tài nguyên ({resources.length})</h2>
                <p className="text-xs text-slate-500">Link tải có hiệu lực trong 15 phút</p>
              </div>
            </div>

            {resources.length > 0 ? (
              <div className="divide-y divide-white/[0.04]">
                {resources.map((res) => {
                  const colorClass = RESOURCE_COLORS[res.type] || "text-slate-400 bg-white/[0.06]";
                  return (
                    <div key={res.id} className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
                          {RESOURCE_ICONS[res.type] || <FileText className="h-5 w-5" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-white text-sm truncate">{res.name}</p>
                          <p className="text-xs text-slate-500 capitalize">{res.type.toLowerCase()}</p>
                        </div>
                      </div>
                      {res.isDownloadable ? (
                        <a href={res.url} target="_blank" rel="noopener noreferrer" download>
                          <Button size="sm" className="gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white text-xs shadow-lg shadow-violet-500/20">
                            <Download className="h-3.5 w-3.5" /> Tải xuống
                          </Button>
                        </a>
                      ) : (
                        <a href={res.url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="outline" className="gap-1.5 rounded-xl border-white/10 text-slate-300 hover:bg-white/[0.05] text-xs">
                            <ExternalLink className="h-3.5 w-3.5" /> Mở liên kết
                          </Button>
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="px-6 py-12 text-center">
                <div className="w-12 h-12 rounded-full bg-white/[0.04] flex items-center justify-center mx-auto mb-3">
                  <FileText className="h-6 w-6 text-slate-600" />
                </div>
                <p className="text-slate-500 text-sm">Chưa có tài nguyên nào</p>
                <p className="text-slate-600 text-xs mt-1">Tài nguyên sẽ được cập nhật sớm</p>
              </div>
            )}
          </div>

          {/* ===== WORKFLOW GUIDE ===== */}
          {hasGuide && (
            <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-6 space-y-5">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Layers className="h-4 w-4 text-cyan-400" />
                Hướng dẫn sử dụng
              </h2>

              {workflowSteps.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Các bước thực hiện</p>
                  <div className="relative">
                    <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-cyan-500/30 via-violet-500/30 to-transparent" />
                    <div className="space-y-4">
                      {workflowSteps.map((step: string, i: number) => {
                        const Icon = STEP_ICONS[i % STEP_ICONS.length];
                        return (
                          <div key={i} className="relative flex items-start gap-3">
                            <div className="relative z-10 w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/20 flex items-center justify-center shrink-0">
                              <Icon className="h-3.5 w-3.5 text-cyan-400" />
                            </div>
                            <div className="pt-1.5">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400/60">Bước {i + 1}</span>
                              <p className="text-sm text-slate-300 leading-relaxed mt-0.5">{step}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {(inputRequirements.length > 0 || outputFormats.length > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {inputRequirements.length > 0 && (
                    <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-4 space-y-2">
                      <p className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Upload className="h-3 w-3" /> Input yêu cầu
                      </p>
                      <ul className="space-y-1.5">
                        {inputRequirements.map((req: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
                            <div className="w-1 h-1 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {outputFormats.length > 0 && (
                    <div className="rounded-xl bg-emerald-500/5 border border-emerald-500/15 p-4 space-y-2">
                      <p className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Download className="h-3 w-3" /> Output nhận được
                      </p>
                      <ul className="space-y-1.5">
                        {outputFormats.map((fmt: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                            <CheckCircle className="h-3 w-3 text-emerald-400 mt-0.5 shrink-0" />
                            {fmt}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ===== REVIEW CTA ===== */}
          <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5 p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                <Star className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Bạn thấy sản phẩm thế nào?</p>
                <p className="text-xs text-slate-500">Đánh giá của bạn giúp cộng đồng quyết định mua hàng</p>
              </div>
            </div>
            <Link href={`/products/${productSlug}#reviews`} className="shrink-0">
              <Button size="sm" className="gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs shadow-lg shadow-amber-500/20">
                <Star className="h-3.5 w-3.5" /> Đánh giá ngay
              </Button>
            </Link>
          </div>

        </div>
      </main>
    </PublicLayout>
  );
}

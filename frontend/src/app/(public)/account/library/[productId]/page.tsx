"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import libraryService, { type LibraryProduct, type ProductResourceItem } from "@/services/library.service";
import {
  ArrowLeft,
  FolderOpen,
  Download,
  FileText,
  Video,
  Image,
  ExternalLink,
  Lock,
  Clock,
} from "lucide-react";
import { ACCESS_TYPE_LABELS } from "@/constants";

const RESOURCE_ICONS: Record<string, React.ReactNode> = {
  FILE: <FileText className="h-5 w-5" />,
  VIDEO: <Video className="h-5 w-5" />,
  IMAGE: <Image className="h-5 w-5" />,
  LINK: <ExternalLink className="h-5 w-5" />,
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date));

export default function LibraryProductPage() {
  const params = useParams();
  const productId = Number(params.productId);

  const [product, setProduct] = useState<LibraryProduct | null>(null);
  const [resources, setResources] = useState<ProductResourceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) return;
    const fetch = async () => {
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
    fetch();
  }, [productId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 mx-auto max-w-3xl px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Lock className="h-12 w-12 text-red-400 mx-auto" />
            <p className="text-lg text-slate-500 dark:text-slate-400">{error}</p>
            <Link href="/account/library">
              <Button variant="outline" className="gap-2"><ArrowLeft className="h-4 w-4" /> Quay lại thư viện</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Link href="/account/library">
            <Button variant="ghost" size="sm" className="gap-1 text-slate-500">
              <ArrowLeft className="h-4 w-4" /> Quay lại thư viện
            </Button>
          </Link>

          {/* Product info */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-start gap-4">
              {product?.thumbnailUrl ? (
                <img
                  src={product.thumbnailUrl}
                  alt={product.name}
                  className="w-20 h-20 rounded-xl object-cover flex-shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-xl bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center flex-shrink-0">
                  <FolderOpen className="h-8 w-8 text-purple-500" />
                </div>
              )}
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">{product?.name}</h1>
                <div className="flex flex-wrap gap-2 text-xs">
                  {product?.version && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                      v{product.version}
                    </span>
                  )}
                  {product?.accessType && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400">
                      {ACCESS_TYPE_LABELS[product.accessType] || product.accessType}
                    </span>
                  )}
                </div>
                <div className="flex gap-4 text-xs text-slate-400">
                  {product?.startedAt && (
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Kích hoạt: {formatDate(product.startedAt)}
                    </span>
                  )}
                  {product?.expiredAt && (
                    <span className="flex items-center gap-1 text-amber-500">
                      <Clock className="h-3 w-3" /> Hết hạn: {formatDate(product.expiredAt)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Resources */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Download className="h-4 w-4 text-purple-600" />
                Tài nguyên ({resources.length})
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Liên kết tải có hiệu lực trong 15 phút
              </p>
            </div>

            {resources.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {resources.map((res) => (
                  <div key={res.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                        {RESOURCE_ICONS[res.type] || <FileText className="h-5 w-5" />}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white text-sm">{res.name}</p>
                        <p className="text-xs text-slate-400">{res.type}</p>
                      </div>
                    </div>
                    {res.isDownloadable ? (
                      <a href={res.url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="gap-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs">
                          <Download className="h-3.5 w-3.5" /> Tải xuống
                        </Button>
                      </a>
                    ) : (
                      <a href={res.url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="gap-1.5 rounded-lg text-xs">
                          <ExternalLink className="h-3.5 w-3.5" /> Mở
                        </Button>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-12 text-center text-slate-400">
                <FileText className="h-8 w-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                <p>Chưa có tài nguyên nào</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

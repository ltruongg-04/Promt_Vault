"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import promptService, { type PromptResponse } from "@/services/prompt.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import type { PageResponse } from "@/services/product.service";
import { PROMPT_TYPE_LABELS } from "@/constants";
import {
  Search,
  SlidersHorizontal,
  Copy,
  Eye,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
  Check,
} from "lucide-react";
import Link from "next/link";

function PromptLibraryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [prompts, setPrompts] = useState<PromptResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<PromptResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const keyword = searchParams.get("keyword") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const promptType = searchParams.get("promptType") || "";
  const sort = searchParams.get("sort") || "createdAt,desc";
  const page = parseInt(searchParams.get("page") || "0");
  const [searchInput, setSearchInput] = useState(keyword);

  const fetchPrompts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await promptService.getPrompts({
        keyword: keyword || undefined,
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        promptType: promptType || undefined,
        sort,
        page,
        size: 12,
      });
      setPrompts(data.content);
      setPageData(data);
    } catch (err) {
      console.error("Failed to fetch prompts:", err);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, categoryId, promptType, sort, page]);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  useEffect(() => {
    categoryService.getActiveCategories().then(setCategories).catch(console.error);
  }, []);

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.set("page", "0");
    router.push(`/prompts?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilter("keyword", searchInput);
  };

  const handleCopy = async (prompt: PromptResponse) => {
    if (!prompt.promptContent) return;
    try {
      await navigator.clipboard.writeText(prompt.promptContent);
      await promptService.copyPrompt(prompt.id);
      setCopiedId(prompt.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      console.error("Failed to copy");
    }
  };

  const hasActiveFilters = keyword || categoryId || promptType;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-purple-950 via-violet-950 to-slate-950 text-white py-16">
          <div className="mx-auto max-w-7xl px-4 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-sm border border-white/20">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Hoàn toàn miễn phí
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Thư viện{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Prompt miễn phí
              </span>
            </h1>
            <p className="text-lg text-purple-200/70 max-w-xl mx-auto">
              Sao chép và sử dụng ngay hàng trăm prompt cho ChatGPT, Midjourney, Stable Diffusion và nhiều công cụ AI khác.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Search + Filter */}
          <div className="flex gap-3 mb-6">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm kiếm prompt..."
                  className="pl-10 h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                />
              </div>
              <Button type="submit" className="h-11 px-5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white">
                Tìm
              </Button>
            </form>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={`h-11 rounded-xl gap-2 ${showFilters ? "border-purple-500 text-purple-600" : ""}`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Bộ lọc</span>
            </Button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mb-6 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Danh mục</label>
                  <select
                    value={categoryId}
                    onChange={(e) => updateFilter("categoryId", e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                  >
                    <option value="">Tất cả</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 block">Loại prompt</label>
                  <select
                    value={promptType}
                    onChange={(e) => updateFilter("promptType", e.target.value)}
                    className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                  >
                    <option value="">Tất cả</option>
                    {Object.entries(PROMPT_TYPE_LABELS).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={() => { router.push("/prompts"); setSearchInput(""); }} className="text-red-500 gap-1">
                  <X className="h-4 w-4" /> Xóa bộ lọc
                </Button>
              )}
            </div>
          )}

          {/* Sort bar */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {pageData ? `${pageData.totalElements} prompt` : "Đang tải..."}
            </p>
            <select
              value={sort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              className="h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-3 text-sm"
            >
              <option value="createdAt,desc">Mới nhất</option>
              <option value="copyCount,desc">Được copy nhiều</option>
              <option value="viewCount,desc">Xem nhiều</option>
            </select>
          </div>

          {/* Prompt Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800 h-64" />
              ))}
            </div>
          ) : prompts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {prompts.map((prompt) => (
                <div
                  key={prompt.id}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:shadow-xl hover:shadow-purple-500/5 transition-all duration-300 hover:-translate-y-1 flex flex-col"
                >
                  {/* Thumbnail / Type badge */}
                  <div className="relative aspect-[2/1] bg-gradient-to-br from-purple-100 to-violet-100 dark:from-purple-900/30 dark:to-violet-900/30 overflow-hidden">
                    {prompt.thumbnailUrl ? (
                      <img
                        src={prompt.thumbnailUrl.startsWith("/") ? `http://localhost:8080${prompt.thumbnailUrl}` : prompt.thumbnailUrl}
                        alt={prompt.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Sparkles className="h-10 w-10 text-purple-300 dark:text-purple-700" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-white/90 dark:bg-slate-900/90 text-purple-700 dark:text-purple-400 backdrop-blur-sm">
                        {PROMPT_TYPE_LABELS[prompt.promptType] || prompt.promptType}
                      </span>
                    </div>
                    {prompt.toolName && (
                      <div className="absolute top-3 right-3">
                        <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-purple-600 text-white">
                          {prompt.toolName}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 p-4 space-y-3">
                    {prompt.categoryName && (
                      <p className="text-xs font-medium text-purple-600 dark:text-purple-400 uppercase tracking-wide">
                        {prompt.categoryName}
                      </p>
                    )}

                    <Link href={`/prompts/${prompt.slug}`}>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white line-clamp-2 group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors cursor-pointer">
                        {prompt.title}
                      </h3>
                    </Link>

                    {prompt.tags && prompt.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {prompt.tags.slice(0, 3).map((tag) => (
                          <span key={tag.id} className="px-2 py-0.5 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> {prompt.viewCount}
                      </span>
                      <span className="flex items-center gap-1">
                        <Copy className="h-3.5 w-3.5" /> {prompt.copyCount}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleCopy(prompt)}
                      className={`h-8 gap-1.5 rounded-lg text-xs font-medium transition-all ${
                        copiedId === prompt.id
                          ? "bg-green-500 hover:bg-green-600 text-white"
                          : "bg-purple-600 hover:bg-purple-700 text-white"
                      }`}
                    >
                      {copiedId === prompt.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Đã copy
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Sparkles className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-500 dark:text-slate-400">Chưa có prompt nào.</p>
            </div>
          )}

          {/* Pagination */}
          {pageData && pageData.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <Button variant="outline" size="sm" disabled={pageData.first} onClick={() => updateFilter("page", String(page - 1))} className="rounded-xl">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              {Array.from({ length: Math.min(pageData.totalPages, 7) }, (_, i) => {
                let pageNum = i;
                if (pageData.totalPages > 7) {
                  if (page < 4) pageNum = i;
                  else if (page > pageData.totalPages - 4) pageNum = pageData.totalPages - 7 + i;
                  else pageNum = page - 3 + i;
                }
                return (
                  <Button
                    key={pageNum}
                    variant={pageNum === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateFilter("page", String(pageNum))}
                    className={`rounded-xl min-w-[36px] ${pageNum === page ? "bg-purple-600 text-white" : ""}`}
                  >
                    {pageNum + 1}
                  </Button>
                );
              })}
              <Button variant="outline" size="sm" disabled={pageData.last} onClick={() => updateFilter("page", String(page + 1))} className="rounded-xl">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function PromptsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
          <div className="animate-spin h-8 w-8 border-4 border-purple-500 border-t-transparent rounded-full" />
        </div>
      }
    >
      <PromptLibraryContent />
    </Suspense>
  );
}

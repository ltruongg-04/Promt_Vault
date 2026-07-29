"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import promptService, { type PromptResponse } from "@/services/prompt.service";
import { PROMPT_TYPE_LABELS } from "@/constants";
import {
  Copy,
  Check,
  Eye,
  ArrowLeft,
  Tag,
  Sparkles,
  Wrench,
} from "lucide-react";

export default function PromptDetailPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [prompt, setPrompt] = useState<PromptResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [copiedNeg, setCopiedNeg] = useState(false);

  useEffect(() => {
    if (!slug) return;
    promptService
      .getPromptBySlug(slug)
      .then(setPrompt)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug]);

  const handleCopy = async (text: string, isNeg = false) => {
    try {
      await navigator.clipboard.writeText(text);
      if (!isNeg) {
        await promptService.copyPrompt(prompt!.id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } else {
        setCopiedNeg(true);
        setTimeout(() => setCopiedNeg(false), 2500);
      }
    } catch {
      console.error("Failed to copy");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 mx-auto max-w-4xl px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-10 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!prompt) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Sparkles className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Không tìm thấy prompt
            </h1>
            <Link href="/prompts">
              <Button variant="outline" className="mt-4 gap-2">
                <ArrowLeft className="h-4 w-4" /> Quay lại thư viện
              </Button>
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
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
            <Link href="/" className="hover:text-purple-600">Trang chủ</Link>
            <span>/</span>
            <Link href="/prompts" className="hover:text-purple-600">Prompt</Link>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium truncate max-w-[200px]">
              {prompt.title}
            </span>
          </nav>

          {/* Header */}
          <div className="space-y-4 mb-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 text-xs font-medium rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                {PROMPT_TYPE_LABELS[prompt.promptType] || prompt.promptType}
              </span>
              {prompt.toolName && (
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Wrench className="h-3 w-3" /> {prompt.toolName}
                </span>
              )}
              {prompt.categoryName && (
                <span className="px-3 py-1 text-xs font-medium rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {prompt.categoryName}
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
              {prompt.title}
            </h1>

            {prompt.description && (
              <p className="text-slate-500 dark:text-slate-400 text-lg leading-relaxed">
                {prompt.description}
              </p>
            )}

            <div className="flex items-center gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" /> {prompt.viewCount} lượt xem
              </span>
              <span className="flex items-center gap-1">
                <Copy className="h-4 w-4" /> {prompt.copyCount} lượt copy
              </span>
            </div>
          </div>

          {/* Thumbnail */}
          {prompt.thumbnailUrl && (
            <div className="mb-8 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <img
                src={prompt.thumbnailUrl.startsWith("/") ? `http://localhost:8080${prompt.thumbnailUrl}` : prompt.thumbnailUrl}
                alt={prompt.title}
                className="w-full object-cover max-h-[400px]"
              />
            </div>
          )}

          {/* Prompt Content */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  Prompt
                </h2>
                <Button
                  size="sm"
                  onClick={() => handleCopy(prompt.promptContent || "")}
                  className={`gap-1.5 rounded-lg transition-all ${
                    copied
                      ? "bg-green-500 hover:bg-green-600 text-white"
                      : "bg-purple-600 hover:bg-purple-700 text-white"
                  }`}
                >
                  {copied ? (
                    <><Check className="h-4 w-4" /> Đã sao chép!</>
                  ) : (
                    <><Copy className="h-4 w-4" /> Sao chép</>
                  )}
                </Button>
              </div>
              <pre className="p-5 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-mono leading-relaxed overflow-x-auto">
                {prompt.promptContent}
              </pre>
            </div>

            {/* Negative Prompt */}
            {prompt.negativePrompt && (
              <div className="rounded-2xl border border-red-200 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/20 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-3 border-b border-red-200 dark:border-red-900/30 bg-white dark:bg-slate-800/50">
                  <h2 className="text-sm font-semibold text-red-700 dark:text-red-400">
                    Negative Prompt
                  </h2>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(prompt.negativePrompt || "", true)}
                    className={`gap-1.5 rounded-lg text-xs ${
                      copiedNeg
                        ? "border-green-500 text-green-600"
                        : "border-red-200 text-red-600 hover:bg-red-50"
                    }`}
                  >
                    {copiedNeg ? (
                      <><Check className="h-3.5 w-3.5" /> Đã copy</>
                    ) : (
                      <><Copy className="h-3.5 w-3.5" /> Copy</>
                    )}
                  </Button>
                </div>
                <pre className="p-5 text-sm text-red-800 dark:text-red-300 whitespace-pre-wrap font-mono leading-relaxed">
                  {prompt.negativePrompt}
                </pre>
              </div>
            )}
          </div>

          {/* Tags */}
          {prompt.tags && prompt.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4" /> Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {prompt.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/prompts?keyword=${tag.name}`}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-purple-50 hover:text-purple-600 dark:hover:bg-purple-900/20 dark:hover:text-purple-400 transition-colors"
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

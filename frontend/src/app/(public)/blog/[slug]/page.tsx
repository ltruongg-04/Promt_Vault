"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { ArrowLeft, BookOpen, Clock, Eye, User } from "lucide-react";

interface ArticleDetail {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  thumbnailUrl: string;
  authorName: string;
  viewCount: number;
  publishedAt: string;
}

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(d));

export default function BlogDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    api.get(`/public/articles/${slug}`)
      .then((res) => setArticle(res.data))
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 mx-auto max-w-3xl px-4 py-8 space-y-4">
          <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-lg text-slate-500">Không tìm thấy bài viết</p>
            <Link href="/blog"><Button variant="outline" className="mt-4 gap-2"><ArrowLeft className="h-4 w-4" /> Blog</Button></Link>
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
        <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          <Link href="/blog">
            <Button variant="ghost" size="sm" className="gap-1 text-slate-500">
              <ArrowLeft className="h-4 w-4" /> Blog
            </Button>
          </Link>

          <h1 className="text-3xl font-bold text-slate-900 dark:text-white leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center gap-4 text-sm text-slate-400">
            {article.authorName && (
              <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {article.authorName}</span>
            )}
            {article.publishedAt && (
              <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formatDate(article.publishedAt)}</span>
            )}
            <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {article.viewCount}</span>
          </div>

          {article.thumbnailUrl && (
            <img src={article.thumbnailUrl} alt={article.title} className="w-full rounded-2xl object-cover max-h-[400px]" />
          )}

          <div
            className="prose prose-slate dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: article.content || "" }}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
}

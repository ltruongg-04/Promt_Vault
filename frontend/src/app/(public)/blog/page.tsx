"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { getMediaUrl } from "@/lib/media";
import { BookOpen, ChevronLeft, ChevronRight, Eye, Clock, ArrowRight } from "lucide-react";

interface Article {
  id: number;
  title: string;
  slug: string;
  summary: string;
  thumbnailUrl: string;
  authorName: string;
  viewCount: number;
  publishedAt: string;
}

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(d));

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setIsLoading(true);
      try {
        const { data } = await api.get(`/public/articles?page=${page}&size=9`);
        setArticles(data.content);
        setTotalPages(data.totalPages);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, [page]);

  return (
    <PublicLayout>
      
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-3">
              <BookOpen className="h-8 w-8 text-blue-600" /> Blog
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-2">
              Chia sẻ kiến thức về AI, Prompt Engineering và công nghệ
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : articles.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {articles.map((a) => (
                  <Link key={a.id} href={`/blog/${a.slug}`}>
                    <article className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] overflow-hidden hover:shadow-lg hover:border-violet-500/20 transition-all group">
                      <div className="aspect-video bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                        {a.thumbnailUrl ? (
                          <img src={getMediaUrl(a.thumbnailUrl)} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <BookOpen className="h-10 w-10 text-slate-300 dark:text-slate-600" />
                          </div>
                        )}
                      </div>
                      <div className="p-5 space-y-3">
                        <h2 className="font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {a.title}
                        </h2>
                        {a.summary && (
                          <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{a.summary}</p>
                        )}
                        <div className="flex items-center justify-between text-xs text-slate-400">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {a.publishedAt ? formatDate(a.publishedAt) : "—"}</span>
                          <span className="flex items-center gap-1"><Eye className="h-3 w-3" /> {a.viewCount}</span>
                        </div>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-xl">
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm text-slate-500">Trang {page + 1} / {totalPages}</span>
                  <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)} className="rounded-xl">
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20">
              <BookOpen className="h-12 w-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <p className="text-lg text-slate-500 dark:text-slate-400">Chưa có bài viết nào.</p>
              <Link href="/">
                <Button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl gap-2">
                  Về trang chủ <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

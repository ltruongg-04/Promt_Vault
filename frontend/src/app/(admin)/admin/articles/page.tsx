"use client";

import { useEffect, useState, useCallback } from "react";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FileText, Plus, ChevronLeft, ChevronRight, Pencil, Trash2, Eye } from "lucide-react";
import Link from "next/link";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface ArticleItem {
  id: number;
  title: string;
  slug: string;
  summary: string;
  status: string;
  viewCount: number;
  authorName: string;
  publishedAt: string;
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400",
  PUBLISHED: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400",
  HIDDEN: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400",
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ title: "", slug: "", summary: "", content: "", thumbnailUrl: "", status: "DRAFT" });

  const fetchArticles = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await api.get(`/admin/articles?page=${page}&size=15&sort=createdAt,desc`);
      setArticles(data.content);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchArticles(); }, [fetchArticles]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ title: "", slug: "", summary: "", content: "", thumbnailUrl: "", status: "DRAFT" });
    setDialogOpen(true);
  };

  const openEdit = async (id: number) => {
    try {
      const { data } = await api.get(`/admin/articles`);
      const article = data.content.find((a: ArticleItem) => a.id === id);
      if (article) {
        setEditingId(id);
        setForm({ title: article.title, slug: article.slug, summary: article.summary || "", content: "", thumbnailUrl: "", status: article.status });
        setDialogOpen(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await api.put(`/admin/articles/${editingId}`, form);
      } else {
        await api.post("/admin/articles", form);
      }
      setDialogOpen(false);
      fetchArticles();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa bài viết này?")) return;
    try {
      await api.delete(`/admin/articles/${id}`);
      fetchArticles();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="h-6 w-6 text-blue-600" /> Quản lý bài viết
        </h1>
        <Button onClick={openCreate} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
          <Plus className="h-4 w-4" /> Thêm bài viết
        </Button>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <th className="text-left px-4 py-3 font-medium text-slate-500">Tiêu đề</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 hidden md:table-cell">Tác giả</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500">Trạng thái</th>
              <th className="text-left px-4 py-3 font-medium text-slate-500 hidden md:table-cell">Lượt xem</th>
              <th className="text-right px-4 py-3 font-medium text-slate-500">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? [...Array(5)].map((_, i) => (
              <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
                {[...Array(5)].map((_, j) => <td key={j} className="px-4 py-4"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" /></td>)}
              </tr>
            )) : articles.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-16 text-center text-slate-400">Chưa có bài viết</td></tr>
            ) : articles.map((a) => (
              <tr key={a.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900 dark:text-white truncate max-w-[300px]">{a.title}</p>
                  <p className="text-xs text-slate-400">/{a.slug}</p>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-slate-500">{a.authorName || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full ${STATUS_STYLES[a.status] || ""}`}>{a.status}</span>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-slate-500">{a.viewCount}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex gap-1 justify-end">
                    {a.slug && a.status === "PUBLISHED" && (
                      <Link href={`/blog/${a.slug}`} target="_blank">
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-emerald-600" title="Xem bài viết">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => openEdit(a.id)} className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600">
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(a.id)} className="h-8 w-8 p-0 text-slate-400 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </Button>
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

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-slate-900 dark:text-white">
              {editingId ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Tiêu đề</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-slate-50 dark:bg-slate-800" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Slug</Label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="bg-slate-50 dark:bg-slate-800" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Tóm tắt</Label>
              <textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={2} className="w-full rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Nội dung</Label>
              <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={6} className="w-full rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Trạng thái</Label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full h-10 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 text-sm text-slate-900 dark:text-white">
                <option value="DRAFT">Nháp</option>
                <option value="PUBLISHED">Xuất bản</option>
                <option value="HIDDEN">Ẩn</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Hủy</Button>
              <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white">
                {editingId ? "Cập nhật" : "Tạo mới"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

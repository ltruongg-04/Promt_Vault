"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import promptService, { type PromptResponse } from "@/services/prompt.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import type { PageResponse } from "@/services/product.service";
import { PROMPT_TYPE_LABELS } from "@/constants";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  MessageSquare,
  Copy,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface PromptForm {
  title: string;
  slug: string;
  description: string;
  promptContent: string;
  negativePrompt: string;
  toolName: string;
  promptType: string;
  thumbnailUrl: string;
  categoryId: string;
}

const emptyForm: PromptForm = {
  title: "",
  slug: "",
  description: "",
  promptContent: "",
  negativePrompt: "",
  toolName: "",
  promptType: "TEXT_TO_TEXT",
  thumbnailUrl: "",
  categoryId: "",
};

export default function AdminPromptsPage() {
  const [prompts, setPrompts] = useState<PromptResponse[]>([]);
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<PromptResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PromptForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchPrompts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await promptService.adminGetPrompts({
        keyword: keyword || undefined,
        page,
        size: 10,
        sort: "createdAt,desc",
      });
      setPrompts(data.content);
      setPageData(data);
    } catch (err) {
      console.error("Failed to fetch prompts:", err);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, page]);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  useEffect(() => {
    categoryService.getAllCategories().then(setCategories).catch(console.error);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(searchInput);
    setPage(0);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setDialogOpen(true);
  };

  const openEdit = async (id: number) => {
    try {
      const data = await promptService.adminGetPrompt(id);
      setEditingId(id);
      setForm({
        title: data.title,
        slug: data.slug,
        description: data.description || "",
        promptContent: data.promptContent || "",
        negativePrompt: data.negativePrompt || "",
        toolName: data.toolName || "",
        promptType: data.promptType,
        thumbnailUrl: data.thumbnailUrl || "",
        categoryId: data.categoryId ? String(data.categoryId) : "",
      });
      setError("");
      setDialogOpen(true);
    } catch (err) {
      console.error("Failed to load prompt:", err);
    }
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.promptContent.trim()) {
      setError("Tiêu đề và nội dung prompt không được để trống");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload: Record<string, unknown> = {
        title: form.title,
        slug: form.slug || undefined,
        description: form.description || undefined,
        promptContent: form.promptContent,
        negativePrompt: form.negativePrompt || undefined,
        toolName: form.toolName || undefined,
        promptType: form.promptType,
        thumbnailUrl: form.thumbnailUrl || undefined,
        categoryId: form.categoryId ? parseInt(form.categoryId) : undefined,
      };

      if (editingId) {
        await promptService.adminUpdatePrompt(editingId, payload);
      } else {
        await promptService.adminCreatePrompt(payload);
      }
      setDialogOpen(false);
      fetchPrompts();
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || "Có lỗi xảy ra";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa prompt này?")) return;
    try {
      await promptService.adminDeletePrompt(id);
      fetchPrompts();
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-purple-600" />
            Quản lý Prompt
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {pageData ? `${pageData.totalElements} prompt` : "Đang tải..."}
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl">
          <Plus className="h-4 w-4" />
          Thêm prompt
        </Button>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm kiếm prompt..."
            className="pl-10 h-10 rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          />
        </div>
        <Button type="submit" className="h-10 rounded-xl bg-purple-600 hover:bg-purple-700 text-white">
          Tìm
        </Button>
      </form>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Tiêu đề</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden md:table-cell">Loại</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden sm:table-cell">Tool</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden lg:table-cell">Thống kê</th>
                <th className="text-right px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : prompts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-16 text-center text-slate-400">
                    Chưa có prompt nào
                  </td>
                </tr>
              ) : (
                prompts.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white truncate max-w-[250px]">{p.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{p.categoryName || "Chưa phân loại"}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs px-2 py-1 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400">
                        {PROMPT_TYPE_LABELS[p.promptType] || p.promptType}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-slate-500 dark:text-slate-400">
                      {p.toolName || "—"}
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell">
                      <div className="flex items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {p.viewCount}</span>
                        <span className="flex items-center gap-1"><Copy className="h-3.5 w-3.5" /> {p.copyCount}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(p.id)} className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600">
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)} className="h-8 w-8 p-0 text-slate-400 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pageData && pageData.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Trang {page + 1} / {pageData.totalPages}
            </p>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={pageData.first} onClick={() => setPage(page - 1)} className="rounded-lg">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" disabled={pageData.last} onClick={() => setPage(page + 1)} className="rounded-lg">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-slate-900 dark:text-white">
              {editingId ? "Sửa prompt" : "Thêm prompt mới"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg">{error}</p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-2">
                <Label className="text-slate-700 dark:text-slate-300">Tiêu đề *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300">Loại prompt *</Label>
                <select
                  value={form.promptType}
                  onChange={(e) => setForm({ ...form, promptType: e.target.value })}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                >
                  {Object.entries(PROMPT_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300">Tool</Label>
                <Input value={form.toolName} onChange={(e) => setForm({ ...form, toolName: e.target.value })} placeholder="VD: ChatGPT, Midjourney" className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" />
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300">Danh mục</Label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
                >
                  <option value="">Không phân loại</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-700 dark:text-slate-300">Slug</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Tự động tạo" className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-mono text-sm" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Mô tả</Label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Nội dung prompt *</Label>
              <textarea
                value={form.promptContent}
                onChange={(e) => setForm({ ...form, promptContent: e.target.value })}
                rows={6}
                placeholder="Nhập nội dung prompt..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Negative Prompt</Label>
              <textarea
                value={form.negativePrompt}
                onChange={(e) => setForm({ ...form, negativePrompt: e.target.value })}
                rows={3}
                placeholder="Nhập negative prompt (nếu có)"
                className="w-full rounded-lg border border-red-200 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/10 text-slate-900 dark:text-white px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">URL Thumbnail</Label>
              <Input value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} placeholder="https://..." className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700" />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">Hủy</Button>
              <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-purple-600 hover:bg-purple-700 text-white">
                {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Tạo mới"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

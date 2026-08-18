"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DynamicListInput from "@/components/admin/DynamicListInput";
import productService, { type TagResponse } from "@/services/product.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import { PRODUCT_TYPE_LABELS, ACCESS_TYPE_LABELS } from "@/constants";
import {
  ArrowLeft, Save, Layers, Upload, Download, Cpu,
  CheckCircle, Shield, Sparkles, Loader2, Package,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

const inputClass = "bg-[oklch(0.18_0.02_280)] border-white/10 text-slate-200 placeholder:text-slate-500";
const selectClass = "w-full h-10 rounded-lg border border-white/10 bg-[oklch(0.18_0.02_280)] text-slate-200 px-3 text-sm";
const cardClass = "rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-6 space-y-4";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = Number(params.id);

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    slug: "",
    shortDescription: "",
    description: "",
    productType: "WORKFLOW",
    accessType: "ONE_TIME_PURCHASE",
    categoryId: "",
    price: "0",
    salePrice: "",
    thumbnailUrl: "",
    demoVideoUrl: "",
    version: "",
    tagIds: [] as number[],
    // Workflow fields
    benefits: [] as string[],
    warrantyDays: "15",
    workflowSteps: [] as string[],
    inputRequirements: [] as string[],
    outputFormats: [] as string[],
    aiToolsUsed: [] as string[],
  });

  useEffect(() => {
    if (!productId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [cats, tagList, product] = await Promise.all([
          categoryService.getAllCategories(),
          productService.getTags(),
          productService.adminGetProduct(productId),
        ]);

        setCategories(cats);
        setTags(tagList);

        if (product) {
          setForm({
            name: product.name || "",
            slug: product.slug || "",
            shortDescription: product.shortDescription || "",
            description: product.description || "",
            productType: product.productType || "WORKFLOW",
            accessType: product.accessType || "ONE_TIME_PURCHASE",
            categoryId: product.categoryId ? String(product.categoryId) : "",
            price: product.price !== undefined ? String(product.price) : "0",
            salePrice: product.salePrice ? String(product.salePrice) : "",
            thumbnailUrl: product.thumbnailUrl || "",
            demoVideoUrl: product.demoVideoUrl || "",
            version: product.version || "",
            tagIds: product.tags ? product.tags.map((t) => t.id) : [],
            benefits: product.benefits || [],
            warrantyDays: product.warrantyDays ? String(product.warrantyDays) : "15",
            workflowSteps: product.workflowSteps || [],
            inputRequirements: product.inputRequirements || [],
            outputFormats: product.outputFormats || [],
            aiToolsUsed: product.aiToolsUsed || [],
          });
        }
      } catch (err) {
        console.error("Error fetching product detail:", err);
        setError("Không thể tải thông tin sản phẩm");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [productId]);

  const updateField = (key: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleTag = (tagId: number) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Tên sản phẩm không được để trống");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload: Record<string, unknown> = {
        name: form.name,
        slug: form.slug || undefined,
        shortDescription: form.shortDescription || undefined,
        description: form.description || undefined,
        productType: form.productType,
        accessType: form.accessType,
        categoryId: form.categoryId ? parseInt(form.categoryId) : undefined,
        price: parseFloat(form.price) || 0,
        salePrice: form.salePrice ? parseFloat(form.salePrice) : undefined,
        thumbnailUrl: form.thumbnailUrl || undefined,
        demoVideoUrl: form.demoVideoUrl || undefined,
        version: form.version || undefined,
        tagIds: form.tagIds.length > 0 ? form.tagIds : undefined,
        // Workflow fields
        benefits: form.benefits.length > 0 ? form.benefits : undefined,
        warrantyDays: parseInt(form.warrantyDays) || 15,
        workflowSteps: form.workflowSteps.length > 0 ? form.workflowSteps : undefined,
        inputRequirements: form.inputRequirements.length > 0 ? form.inputRequirements : undefined,
        outputFormats: form.outputFormats.length > 0 ? form.outputFormats : undefined,
        aiToolsUsed: form.aiToolsUsed.length > 0 ? form.aiToolsUsed : undefined,
      };

      await productService.adminUpdateProduct(productId, payload);
      toast.success("Cập nhật sản phẩm thành công!");
      router.push("/admin/products");
    } catch (err: unknown) {
      console.error(err);
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message || "Không thể cập nhật sản phẩm");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500 mx-auto" />
          <p className="text-sm text-slate-400">Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  if (error && !form.name) {
    return (
      <div className="text-center py-20 space-y-4">
        <Package className="h-12 w-12 text-slate-600 mx-auto" />
        <h1 className="text-xl font-bold text-white">{error}</h1>
        <Link href="/admin/products">
          <Button variant="outline" className="gap-2 border-white/10 text-slate-300">
            <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/products">
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Chỉnh sửa sản phẩm #{productId}</h1>
            <p className="text-xs text-slate-400 mt-0.5">Cập nhật thông tin chi tiết sản phẩm</p>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. THÔNG TIN CƠ BẢN */}
        <div className={cardClass}>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" /> Thông tin cơ bản
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Tên sản phẩm *</Label>
              <Input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="VD: Workflow AI Tạo Video TikTok Tự Động"
                className={inputClass}
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Slug (URL)</Label>
              <Input
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                placeholder="VD: workflow-ai-tao-video-tiktok (tự tạo từ tên nếu để trống)"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Mô tả ngắn</Label>
            <Input
              value={form.shortDescription}
              onChange={(e) => updateField("shortDescription", e.target.value)}
              placeholder="Mô tả tóm tắt 1-2 câu hiển thị ở thẻ sản phẩm"
              className={inputClass}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-300">Mô tả chi tiết</Label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={5}
              placeholder="Mô tả đầy đủ tính năng, thành phần..."
              className={`w-full rounded-lg p-3 text-sm resize-y focus:outline-none focus:ring-1 focus:ring-violet-500 ${inputClass}`}
            />
          </div>
        </div>

        {/* 2. PHÂN LOẠI & GIÁ */}
        <div className={cardClass}>
          <h2 className="text-base font-semibold text-white">Phân loại & Giá</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Loại sản phẩm</Label>
              <select
                value={form.productType}
                onChange={(e) => updateField("productType", e.target.value)}
                className={selectClass}
              >
                {Object.entries(PRODUCT_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Hình thức truy cập</Label>
              <select
                value={form.accessType}
                onChange={(e) => updateField("accessType", e.target.value)}
                className={selectClass}
              >
                {Object.entries(ACCESS_TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Danh mục</Label>
              <select
                value={form.categoryId}
                onChange={(e) => updateField("categoryId", e.target.value)}
                className={selectClass}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="space-y-2">
              <Label className="text-slate-300">Giá gốc (VND)</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                placeholder="0"
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Giá khuyến mãi (VND)</Label>
              <Input
                type="number"
                value={form.salePrice}
                onChange={(e) => updateField("salePrice", e.target.value)}
                placeholder="Để trống nếu không giảm giá"
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Thời gian bảo hành (ngày)</Label>
              <Input
                type="number"
                value={form.warrantyDays}
                onChange={(e) => updateField("warrantyDays", e.target.value)}
                placeholder="15"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* 3. MEDIA & PHIÊN BẢN */}
        <div className={cardClass}>
          <h2 className="text-base font-semibold text-white">Media & Link</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-300">URL Thumbnail</Label>
              <Input
                value={form.thumbnailUrl}
                onChange={(e) => updateField("thumbnailUrl", e.target.value)}
                placeholder="https://..."
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">URL Video Demo (YouTube)</Label>
              <Input
                value={form.demoVideoUrl}
                onChange={(e) => updateField("demoVideoUrl", e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className={inputClass}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Phiên bản</Label>
              <Input
                value={form.version}
                onChange={(e) => updateField("version", e.target.value)}
                placeholder="VD: 1.0.0"
                className={inputClass}
              />
            </div>
          </div>

          {/* Tags Checkbox */}
          {tags.length > 0 && (
            <div className="space-y-2 pt-2">
              <Label className="text-slate-300">Tags</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => {
                  const selected = form.tagIds.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTag(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        selected
                          ? "border-violet-500 bg-violet-500/20 text-violet-300"
                          : "border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/20"
                      }`}
                    >
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 4. WORKFLOW / AI SPECIFIC FIELDS */}
        <div className={cardClass}>
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Layers className="h-4 w-4 text-cyan-400" /> Chi tiết Workflow AI
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DynamicListInput
              label="Quyền lợi nhận được (Benefits)"
              items={form.benefits}
              onChange={(items) => updateField("benefits", items)}
              placeholder="VD: File workflow gốc JSON"
              icon={<CheckCircle className="h-4 w-4 text-emerald-400" />}
            />
            <DynamicListInput
              label="Các bước sử dụng (Workflow Steps)"
              items={form.workflowSteps}
              onChange={(items) => updateField("workflowSteps", items)}
              placeholder="VD: Bước 1: Upload ảnh sản phẩm"
              icon={<Layers className="h-4 w-4 text-cyan-400" />}
            />
            <DynamicListInput
              label="Đầu vào yêu cầu (Input Requirements)"
              items={form.inputRequirements}
              onChange={(items) => updateField("inputRequirements", items)}
              placeholder="VD: 1 Ảnh sản phẩm nền trắng (PNG)"
              icon={<Upload className="h-4 w-4 text-blue-400" />}
            />
            <DynamicListInput
              label="Kết quả nhận được (Output Formats)"
              items={form.outputFormats}
              onChange={(items) => updateField("outputFormats", items)}
              placeholder="VD: Video MP4 1080x1920 (15 giây)"
              icon={<Download className="h-4 w-4 text-emerald-400" />}
            />
          </div>

          <DynamicListInput
            label="Công cụ AI sử dụng (AI Tools Used)"
            items={form.aiToolsUsed}
            onChange={(items) => updateField("aiToolsUsed", items)}
            placeholder="VD: ComfyUI, FLUX.1, AnimateDiff"
            icon={<Cpu className="h-4 w-4 text-amber-400" />}
          />
        </div>

        {/* SUBMIT BUTTON */}
        <div className="flex justify-end gap-3 pt-4">
          <Link href="/admin/products">
            <Button type="button" variant="outline" className="border-white/10 text-slate-300 hover:bg-white/[0.05]">
              Hủy
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={saving}
            className="gap-2 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white min-w-[140px]"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import productService, { type TagResponse, type ProductResponse } from "@/services/product.service";
import categoryService, { type CategoryResponse } from "@/services/category.service";
import { PRODUCT_TYPE_LABELS, ACCESS_TYPE_LABELS } from "@/constants";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = parseInt(params.id as string);

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    slug: "",
    shortDescription: "",
    description: "",
    productType: "CHATBOT",
    accessType: "ONE_TIME_PURCHASE",
    categoryId: "",
    price: "0",
    salePrice: "",
    thumbnailUrl: "",
    demoVideoUrl: "",
    version: "",
    tagIds: [] as number[],
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [product, cats, allTags] = await Promise.all([
          productService.adminGetProduct(productId),
          categoryService.getAllCategories(),
          productService.getTags(),
        ]);

        setCategories(cats);
        setTags(allTags);

        setForm({
          name: product.name,
          slug: product.slug,
          shortDescription: product.shortDescription || "",
          description: product.description || "",
          productType: product.productType,
          accessType: product.accessType,
          categoryId: product.categoryId ? String(product.categoryId) : "",
          price: String(product.price),
          salePrice: product.salePrice ? String(product.salePrice) : "",
          thumbnailUrl: product.thumbnailUrl || "",
          demoVideoUrl: product.demoVideoUrl || "",
          version: product.version || "",
          tagIds: product.tags?.map((t) => t.id) || [],
        });
      } catch (err) {
        console.error("Failed to load product:", err);
        setError("Không tìm thấy sản phẩm");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [productId]);

  const updateField = (key: string, value: string | number | number[]) => {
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
        categoryId: form.categoryId ? parseInt(form.categoryId) : null,
        price: parseFloat(form.price) || 0,
        salePrice: form.salePrice ? parseFloat(form.salePrice) : null,
        thumbnailUrl: form.thumbnailUrl || undefined,
        demoVideoUrl: form.demoVideoUrl || undefined,
        version: form.version || undefined,
        tagIds: form.tagIds.length > 0 ? form.tagIds : [],
      };

      await productService.adminUpdateProduct(productId, payload);
      router.push("/admin/products");
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Có lỗi xảy ra khi cập nhật sản phẩm";
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl space-y-6">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/products">
          <Button variant="ghost" size="sm" className="rounded-xl gap-1 text-slate-500">
            <ArrowLeft className="h-4 w-4" /> Quay lại
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Chỉnh sửa sản phẩm
        </h1>
      </div>

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Thông tin cơ bản
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2 space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Tên sản phẩm *</Label>
              <Input
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Slug</Label>
              <Input
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Phiên bản</Label>
              <Input
                value={form.version}
                onChange={(e) => updateField("version", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-slate-700 dark:text-slate-300">Mô tả ngắn</Label>
            <Input
              value={form.shortDescription}
              onChange={(e) => updateField("shortDescription", e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-slate-700 dark:text-slate-300">Mô tả chi tiết</Label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={6}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Classification */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Phân loại</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Danh mục</Label>
              <select
                value={form.categoryId}
                onChange={(e) => updateField("categoryId", e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
              >
                <option value="">Chọn danh mục</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Loại sản phẩm *</Label>
              <select
                value={form.productType}
                onChange={(e) => updateField("productType", e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
              >
                {Object.entries(PRODUCT_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Loại truy cập</Label>
              <select
                value={form.accessType}
                onChange={(e) => updateField("accessType", e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white px-3 text-sm"
              >
                {Object.entries(ACCESS_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {tags.length > 0 && (
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Tags</Label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      form.tagIds.includes(tag.id)
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-400"
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pricing */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Giá</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Giá gốc (VND)</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">Giá khuyến mãi (VND)</Label>
              <Input
                type="number"
                value={form.salePrice}
                onChange={(e) => updateField("salePrice", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Media */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Hình ảnh & Video</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">URL Thumbnail</Label>
              <Input
                value={form.thumbnailUrl}
                onChange={(e) => updateField("thumbnailUrl", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-700 dark:text-slate-300">URL Video Demo</Label>
              <Input
                value={form.demoVideoUrl}
                onChange={(e) => updateField("demoVideoUrl", e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link href="/admin/products">
            <Button type="button" variant="outline" className="rounded-xl">
              Hủy
            </Button>
          </Link>
          <Button
            type="submit"
            disabled={saving}
            className="gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white min-w-[120px]"
          >
            <Save className="h-4 w-4" />
            {saving ? "Đang lưu..." : "Cập nhật"}
          </Button>
        </div>
      </form>
    </div>
  );
}

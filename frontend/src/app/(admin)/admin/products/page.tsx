"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import productService, { type ProductResponse, type PageResponse } from "@/services/product.service";
import { PRODUCT_TYPE_LABELS, ACCESS_TYPE_LABELS } from "@/constants";
import { getMediaUrl, formatPrice } from "@/lib/media";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Package,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react";

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  DRAFT: { label: "Nháp", className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400" },
  PENDING: { label: "Chờ duyệt", className: "bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400" },
  PUBLISHED: { label: "Đã xuất bản", className: "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" },
  HIDDEN: { label: "Ẩn", className: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400" },
  ARCHIVED: { label: "Lưu trữ", className: "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" },
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [pageData, setPageData] = useState<PageResponse<ProductResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [keyword, setKeyword] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(0);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await productService.adminGetProducts({
        keyword: keyword || undefined,
        status: statusFilter || undefined,
        page,
        size: 10,
        sort: "createdAt,desc",
      });
      setProducts(data.content);
      setPageData(data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setIsLoading(false);
    }
  }, [keyword, statusFilter, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyword(searchInput);
    setPage(0);
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await productService.adminUpdateStatus(id, status);
      fetchProducts();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    try {
      await productService.adminDeleteProduct(id);
      fetchProducts();
    } catch (err) {
      console.error("Failed to delete:", err);
      alert("Không thể xóa sản phẩm này");
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Package className="h-6 w-6 text-blue-600" />
            Quản lý sản phẩm
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {pageData ? `${pageData.totalElements} sản phẩm` : "Đang tải..."}
          </p>
        </div>
        <Link href="/admin/products/create">
          <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
            <Plus className="h-4 w-4" />
            Thêm sản phẩm
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm kiếm sản phẩm..."
              className="pl-10 h-10 rounded-xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            />
          </div>
          <Button type="submit" className="h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white">
            Tìm
          </Button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(0);
          }}
          className="h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 px-3 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABELS).map(([key, val]) => (
            <option key={key} value={key}>{val.label}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Sản phẩm</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden md:table-cell">Loại</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Giá</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden sm:table-cell">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-slate-400 hidden lg:table-cell">Lượt xem</th>
                <th className="text-right px-4 py-3 font-medium text-slate-500 dark:text-slate-400">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-16 text-center text-slate-400">
                    Chưa có sản phẩm nào
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const statusInfo = STATUS_LABELS[product.status] || STATUS_LABELS.DRAFT;
                  return (
                    <tr
                      key={product.id}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      {/* Product info */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
                            {product.thumbnailUrl ? (
                              <img
                                src={getMediaUrl(product.thumbnailUrl)}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900 dark:text-white truncate max-w-[200px]">
                              {product.name}
                            </p>
                            <p className="text-xs text-slate-400 truncate max-w-[200px]">
                              {product.categoryName || "Chưa phân loại"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Type */}
                      <td className="px-4 py-3 hidden md:table-cell">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {product.accessType === "FREE"
                            ? ACCESS_TYPE_LABELS.FREE
                            : formatPrice(product.effectivePrice)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3 hidden sm:table-cell">
                        <select
                          value={product.status}
                          onChange={(e) => handleStatusChange(product.id, e.target.value)}
                          className={`text-xs font-medium rounded-full px-2.5 py-1 border-0 cursor-pointer ${statusInfo.className}`}
                        >
                          {Object.entries(STATUS_LABELS).map(([key, val]) => (
                            <option key={key} value={key}>{val.label}</option>
                          ))}
                        </select>
                      </td>

                      {/* Views */}
                      <td className="px-4 py-3 hidden lg:table-cell">
                        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Eye className="h-3.5 w-3.5" />
                          {product.viewCount}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/products/${product.slug}`} target="_blank">
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-emerald-600" title="Xem trang công khai">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/admin/products/${product.id}/edit`}>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
                            className="h-8 w-8 p-0 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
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
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.first}
                onClick={() => setPage(page - 1)}
                className="rounded-lg"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.last}
                onClick={() => setPage(page + 1)}
                className="rounded-lg"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import api from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Users, Search, Shield, ChevronLeft, ChevronRight, UserCheck, UserX, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface UserItem {
  id: number;
  username: string;
  email: string;
  role: string;
  status: string;
  emailVerified: boolean;
  fullName?: string;
  phone?: string;
  createdAt: string;
}

const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: "Hoạt động", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  INACTIVE: { label: "Tạm khóa", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  BANNED: { label: "Đã cấm", className: "bg-red-500/15 text-red-400 border-red-500/20" },
};

const formatDate = (d: string) =>
  new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(d));

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", String(page));
      params.append("size", "15");
      if (keyword) params.append("keyword", keyword);

      const { data } = await api.get(`/admin/users?${params.toString()}`);
      setUsers(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      toast.error("Không thể tải danh sách người dùng");
    } finally {
      setIsLoading(false);
    }
  }, [page, keyword]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = async (userId: number, newStatus: string) => {
    try {
      await api.patch(`/admin/users/${userId}/status?status=${newStatus}`);
      toast.success("Cập nhật trạng thái thành công");
      fetchUsers();
    } catch {
      toast.error("Không thể cập nhật trạng thái");
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    fetchUsers();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="h-6 w-6 text-violet-400" /> Quản lý Người dùng
          </h1>
          <p className="text-sm text-slate-400 mt-1">Tổng cộng {totalElements} người dùng</p>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm theo username hoặc email..."
            className="pl-9 bg-[oklch(0.15_0.025_280)] border-white/10 text-white placeholder:text-slate-500 rounded-xl"
          />
        </div>
        <Button type="submit" className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white">
          Tìm kiếm
        </Button>
      </form>

      {/* Users Table */}
      <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="text-left px-5 py-3 font-medium text-slate-400 text-xs uppercase">Người dùng</th>
                <th className="text-left px-5 py-3 font-medium text-slate-400 text-xs uppercase">Email</th>
                <th className="text-left px-5 py-3 font-medium text-slate-400 text-xs uppercase">Vai trò</th>
                <th className="text-left px-5 py-3 font-medium text-slate-400 text-xs uppercase">Trạng thái</th>
                <th className="text-left px-5 py-3 font-medium text-slate-400 text-xs uppercase">Ngày tham gia</th>
                <th className="text-right px-5 py-3 font-medium text-slate-400 text-xs uppercase">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    <Loader2 className="h-6 w-6 animate-spin text-violet-400 mx-auto mb-2" />
                    Đang tải danh sách...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    Không tìm thấy người dùng nào
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const statusInfo = STATUS_STYLES[u.status] || STATUS_STYLES.ACTIVE;
                  const initials = u.username.slice(0, 2).toUpperCase();

                  return (
                    <tr key={u.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {initials}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{u.fullName || u.username}</p>
                            <p className="text-xs text-slate-500">@{u.username}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3 text-slate-300 font-mono text-xs">{u.email}</td>

                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          u.role === "ADMIN"
                            ? "bg-purple-500/15 text-purple-400 border border-purple-500/20"
                            : "bg-white/[0.06] text-slate-400 border border-white/[0.06]"
                        }`}>
                          {u.role === "ADMIN" && <Shield className="h-3 w-3" />}
                          {u.role}
                        </span>
                      </td>

                      <td className="px-5 py-3">
                        <select
                          value={u.status}
                          onChange={(e) => handleStatusChange(u.id, e.target.value)}
                          className={`text-xs font-medium rounded-full px-2.5 py-1 border cursor-pointer bg-transparent ${statusInfo.className}`}
                        >
                          <option value="ACTIVE" className="bg-slate-900 text-emerald-400">Hoạt động (ACTIVE)</option>
                          <option value="INACTIVE" className="bg-slate-900 text-amber-400">Tạm khóa (INACTIVE)</option>
                          <option value="BANNED" className="bg-slate-900 text-red-400">Đã cấm (BANNED)</option>
                        </select>
                      </td>

                      <td className="px-5 py-3 text-xs text-slate-500">{formatDate(u.createdAt)}</td>

                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {u.status === "ACTIVE" ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusChange(u.id, "BANNED")}
                              className="h-8 text-xs gap-1 text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                              title="Khóa tài khoản"
                            >
                              <UserX className="h-3.5 w-3.5" /> Khóa
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusChange(u.id, "ACTIVE")}
                              className="h-8 text-xs gap-1 text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10"
                              title="Mở khóa tài khoản"
                            >
                              <UserCheck className="h-3.5 w-3.5" /> Mở khóa
                            </Button>
                          )}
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
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-white/[0.06] flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Trang {page + 1} / {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
                className="gap-1 rounded-xl border-white/10 text-slate-300 hover:bg-white/[0.05] text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Trang trước
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                className="gap-1 rounded-xl border-white/10 text-slate-300 hover:bg-white/[0.05] text-xs"
              >
                Trang sau <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import userService, { type ProfileData, type ProfileUpdateData } from "@/services/user.service";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { User, Heart, Settings, Save, Check, ShoppingBag, FolderOpen } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState<ProfileUpdateData>({
    fullName: "",
    phone: "",
    avatarUrl: "",
    dateOfBirth: "",
  });

  useEffect(() => {
    userService
      .getProfile()
      .then((data) => {
        setProfile(data);
        setForm({
          fullName: data.profile?.fullName || "",
          phone: data.profile?.phone || "",
          avatarUrl: data.profile?.avatarUrl || "",
          dateOfBirth: data.profile?.dateOfBirth || "",
        });
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userService.updateProfile(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error("Failed to update profile:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PublicLayout>
      
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
          {/* Tabs */}
          <div className="flex items-center gap-1 mb-8 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            <Link
              href="/account/profile"
              className="px-4 py-3 text-sm font-medium border-b-2 border-blue-600 text-blue-600 flex items-center gap-2 whitespace-nowrap"
            >
              <Settings className="h-4 w-4" /> Thông tin cá nhân
            </Link>
            <Link
              href="/account/favorites"
              className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap"
            >
              <Heart className="h-4 w-4" /> Yêu thích
            </Link>
            <Link
              href="/account/orders"
              className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap"
            >
              <ShoppingBag className="h-4 w-4" /> Đơn hàng
            </Link>
            <Link
              href="/account/library"
              className="px-4 py-3 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-2 whitespace-nowrap"
            >
              <FolderOpen className="h-4 w-4" /> Thư viện
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-6">
              <div className="h-20 w-20 bg-slate-200 dark:bg-slate-800 rounded-full animate-pulse" />
              <div className="h-10 w-1/2 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-10 w-1/2 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            </div>
          ) : (
            <div className="space-y-8">
              {/* Avatar + Username */}
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                  {profile?.profile?.fullName?.charAt(0)?.toUpperCase() ||
                    profile?.username?.charAt(0)?.toUpperCase() || (
                    <User className="h-8 w-8" />
                  )}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                    {profile?.profile?.fullName || profile?.username}
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {profile?.email}
                  </p>
                  <span className="inline-flex mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                    {profile?.role}
                  </span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSave} className="space-y-6">
                <div className="rounded-2xl border border-white/[0.06] bg-[oklch(0.15_0.025_280)] p-6 space-y-4">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                    Chỉnh sửa thông tin
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-slate-700 dark:text-slate-300">Họ và tên</Label>
                      <Input
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-700 dark:text-slate-300">Số điện thoại</Label>
                      <Input
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-700 dark:text-slate-300">Ngày sinh</Label>
                      <Input
                        type="date"
                        value={form.dateOfBirth}
                        onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                        className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-700 dark:text-slate-300">URL Avatar</Label>
                      <Input
                        value={form.avatarUrl}
                        onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
                        placeholder="https://..."
                        className="bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={saving}
                    className={`gap-2 rounded-xl min-w-[140px] ${
                      saved
                        ? "bg-green-500 hover:bg-green-600"
                        : "bg-blue-600 hover:bg-blue-700"
                    } text-white`}
                  >
                    {saved ? (
                      <><Check className="h-4 w-4" /> Đã lưu</>
                    ) : (
                      <><Save className="h-4 w-4" /> {saving ? "Đang lưu..." : "Lưu thay đổi"}</>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}

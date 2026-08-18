"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/constants";
import { LogIn, LogOut, User, Shield, Search, X, Menu, Sparkles } from "lucide-react";
import { useState } from "react";

interface HeaderProps {
  // Fix: thêm prop để trigger mobile sidebar từ Header
  onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setSearchOpen(false);
    }
  };

  const NAV_LINKS = [
    { label: "Trang chủ", href: "/" },
    { label: "Sản phẩm", href: "/products" },
    { label: "Prompt", href: "/prompts" },
    { label: "Blog", href: "/blog" },
    { label: "Về chúng tôi", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-white/[0.06] bg-[oklch(0.12_0.02_280)]/80 backdrop-blur-xl">
      <div className="flex h-full items-center justify-between px-4 sm:px-6 gap-3">
        {/* Left: Hamburger (mobile) + Logo */}
        <div className="flex items-center gap-3">
          {/* Fix: Hamburger button — chỉ hiện trên mobile (< lg), trigger sidebar overlay */}
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 text-slate-400 hover:text-white hover:bg-white/[0.05] rounded-lg transition-all"
            aria-label="Mở menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Fix: Brand name dùng APP_NAME từ constants, thống nhất toàn app */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-bold text-white hidden sm:block">
              {APP_NAME}
            </span>
          </Link>
        </div>

        {/* Center Nav — desktop only (sidebar đã handle navigation) */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-all duration-200"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search */}
          <div className="relative">
            {searchOpen ? (
              <form onSubmit={handleSearch} className="flex items-center">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm sản phẩm..."
                  autoFocus
                  className="w-44 sm:w-60 h-9 pl-9 pr-8 text-sm rounded-xl border border-white/10 bg-white/5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50 transition-all"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <button
                  type="button"
                  onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-500 hover:text-white"
                  aria-label="Đóng tìm kiếm"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="p-2 text-slate-500 hover:text-white rounded-lg hover:bg-white/[0.05] transition-all"
                aria-label="Tìm kiếm"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Auth Buttons */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              {user.role === "ADMIN" && (
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="gap-1.5 border-violet-500/30 text-violet-400 hover:bg-violet-500/10 hover:border-violet-500/50">
                    <Shield className="h-4 w-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Button>
                </Link>
              )}
              <Link href="/account/profile">
                <Button variant="ghost" size="sm" className="gap-1.5 text-slate-400 hover:text-white hover:bg-white/[0.05]">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.profile?.fullName || user.username}</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                aria-label="Đăng xuất"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 border-white/20 text-white hover:bg-white/10 hover:border-white/30 rounded-xl font-medium"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

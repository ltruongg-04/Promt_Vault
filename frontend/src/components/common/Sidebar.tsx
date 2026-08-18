"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Home,
  Sparkles,
  Bot,
  GitBranch,
  Boxes,
  Wrench,
  BookOpen,
  MessageSquareText,
  ChevronLeft,
  ChevronRight,
  Video,
  FileText,
  Info,
  Cpu,
} from "lucide-react";
import { useState } from "react";
import { APP_NAME } from "@/constants";

const SIDEBAR_SECTIONS = [
  {
    title: "KHÁM PHÁ",
    items: [
      { label: "Trang chủ", href: "/", icon: Home, exact: true },
      { label: "Prompt miễn phí", href: "/prompts", icon: Sparkles, exact: false },
    ],
  },
  {
    title: "SẢN PHẨM",
    items: [
      { label: "Chatbot", href: "/products?productType=CHATBOT", icon: Bot, exact: false },
      { label: "Workflow", href: "/products?productType=WORKFLOW", icon: GitBranch, exact: false },
      { label: "Ứng dụng", href: "/products?productType=APP", icon: Boxes, exact: false },
      { label: "Công cụ AI", href: "/products?productType=AI_TOOL", icon: Wrench, exact: false },
      { label: "Prompt Pack", href: "/products?productType=PROMPT_PACK", icon: MessageSquareText, exact: false },
      { label: "Khóa học", href: "/products?productType=COURSE", icon: BookOpen, exact: false },
    ],
  },
  {
    // Fix: "Tạo Video AI" là tính năng premium — đặt trong section riêng để nổi bật
    title: "CÔNG CỤ AI",
    items: [
      { label: "Tạo Video AI", href: "/workflows", icon: Cpu, exact: false },
    ],
  },
  {
    title: "THÔNG TIN",
    items: [
      { label: "Blog", href: "/blog", icon: FileText, exact: false },
      // Fix: Đổi icon từ CreditCard (💳) → Info — đúng ngữ nghĩa "Về chúng tôi"
      { label: "Về chúng tôi", href: "/about", icon: Info, exact: false },
    ],
  },
];

interface SidebarProps {
  className?: string;
  // Fix: export collapsed state để PublicLayout có thể sync margin-left
  onCollapse?: (collapsed: boolean) => void;
  // Fix: mobile overlay mode — được trigger từ hamburger menu ở Header
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export default function Sidebar({
  className = "",
  onCollapse,
  mobileOpen = false,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [collapsed, setCollapsed] = useState(false);

  const handleToggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    onCollapse?.(next);
  };

  // Fix: active check chính xác cho các link có query params
  // Ví dụ: /products?productType=CHATBOT chỉ active khi cả path VÀ query khớp
  const isItemActive = (href: string, exact: boolean): boolean => {
    const [path, query] = href.split("?");
    if (exact) return pathname === path;

    if (!pathname.startsWith(path)) return false;

    // Nếu có query param thì kiểm tra URL hiện tại phải có query đó
    if (query) {
      const currentSearch = searchParams.toString();
      return currentSearch.includes(query);
    }

    // Không có query → active khi path exact match (tránh /products active tất cả sub-items)
    return pathname === path;
  };

  const sidebarContent = (
    <aside
      className={`flex flex-col h-full border-r border-white/[0.06] bg-[oklch(0.08_0.02_280)] transition-all duration-300 ${
        collapsed ? "w-[68px]" : "w-[240px]"
      } ${className}`}
    >
      {/* Logo — Fix: dùng APP_NAME từ constants thay vì hardcode "AI Templates" */}
      <div className="flex items-center gap-2.5 px-4 h-16 shrink-0 border-b border-white/[0.06]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25 shrink-0">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <span className="text-base font-bold text-white whitespace-nowrap">
            {APP_NAME}
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.href, item.exact);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group ${
                        active
                          ? "bg-violet-500/15 text-violet-400"
                          : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                      }`}
                      title={collapsed ? item.label : undefined}
                      onClick={onMobileClose}
                    >
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          active
                            ? "text-violet-400"
                            : "text-slate-500 group-hover:text-slate-300"
                        }`}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={handleToggleCollapse}
        className="flex items-center justify-center gap-2 px-3 py-3 mx-3 mb-3 rounded-xl text-sm text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all border border-white/[0.06]"
        aria-label={collapsed ? "Mở rộng sidebar" : "Thu nhỏ sidebar"}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <>
            <ChevronLeft className="h-4 w-4" />
            <span>Thu nhỏ</span>
          </>
        )}
      </button>
    </aside>
  );

  return (
    <>
      {/* Desktop sidebar — fixed */}
      <div className={`hidden lg:flex fixed top-0 left-0 z-40 h-screen ${collapsed ? "w-[68px]" : "w-[240px]"} transition-all duration-300`}>
        {sidebarContent}
      </div>

      {/* Mobile overlay sidebar */}
      {mobileOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={onMobileClose}
          />
          {/* Sidebar panel — slide in from left */}
          <div className="fixed top-0 left-0 z-50 h-screen w-[240px] lg:hidden animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
}

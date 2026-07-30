"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Sparkles,
  Bot,
  GitBranch,
  Boxes,
  Wrench,
  BookOpen,
  MessageSquareText,
  CreditCard,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { APP_NAME } from "@/constants";

const SIDEBAR_SECTIONS = [
  {
    title: "KHÁM PHÁ",
    items: [
      { label: "Trang chủ", href: "/", icon: Home },
      { label: "Prompt miễn phí", href: "/prompts", icon: Sparkles },
    ],
  },
  {
    title: "SẢN PHẨM",
    items: [
      { label: "Chatbot", href: "/products?productType=CHATBOT", icon: Bot },
      { label: "Workflow", href: "/products?productType=WORKFLOW", icon: GitBranch },
      { label: "Ứng dụng", href: "/products?productType=APP", icon: Boxes },
      { label: "Công cụ AI", href: "/products?productType=AI_TOOL", icon: Wrench },
      { label: "Prompt Pack", href: "/products?productType=PROMPT_PACK", icon: MessageSquareText },
      { label: "Khóa học", href: "/products?productType=COURSE", icon: BookOpen },
    ],
  },
  {
    title: "KHÁC",
    items: [
      { label: "Bảng giá", href: "/about", icon: CreditCard },
    ],
  },
];

interface SidebarProps {
  className?: string;
}

export default function Sidebar({ className = "" }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen flex flex-col border-r border-white/[0.06] bg-[oklch(0.08_0.02_280)] transition-all duration-300 ${
        collapsed ? "w-[68px]" : "w-[240px]"
      } ${className}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 h-16 shrink-0 border-b border-white/[0.06]">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25 shrink-0">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <span className="text-base font-bold text-white whitespace-nowrap">
            AI Templates
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href.split("?")[0]) &&
                      (item.href.includes("?")
                        ? true
                        : pathname === item.href.split("?")[0]);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group ${
                        isActive
                          ? "bg-violet-500/15 text-violet-400"
                          : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                      }`}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon
                        className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                          isActive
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
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center gap-2 px-3 py-3 mx-3 mb-3 rounded-xl text-sm text-slate-500 hover:text-white hover:bg-white/[0.05] transition-all border border-white/[0.06]"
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
}

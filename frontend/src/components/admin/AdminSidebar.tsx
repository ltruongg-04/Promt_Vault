"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME, ADMIN_NAV_ITEMS } from "@/constants";
import {
  LayoutDashboard,
  Package,
  MessageSquare,
  FolderTree,
  ShoppingCart,
  CreditCard,
  Users,
  FileText,
  Star,
  ArrowLeft,
} from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="h-4 w-4" />,
  Package: <Package className="h-4 w-4" />,
  MessageSquare: <MessageSquare className="h-4 w-4" />,
  FolderTree: <FolderTree className="h-4 w-4" />,
  ShoppingCart: <ShoppingCart className="h-4 w-4" />,
  CreditCard: <CreditCard className="h-4 w-4" />,
  Users: <Users className="h-4 w-4" />,
  FileText: <FileText className="h-4 w-4" />,
  Star: <Star className="h-4 w-4" />,
};

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-slate-200 dark:border-slate-800">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-md">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <div>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {APP_NAME}
            </span>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Admin Panel
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {ADMIN_NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 shadow-sm"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span className={isActive ? "text-blue-600 dark:text-blue-400" : ""}>
                {iconMap[item.icon] || <Package className="h-4 w-4" />}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Back to site */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800">
        <Link
          href="/"
          className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";
import { APP_NAME } from "@/constants";
import { Sparkles } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.06] bg-[oklch(0.08_0.02_280)]">
      <div className="px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand
              Fix: Dùng APP_NAME từ constants thay vì hardcode text
              Fix: Ẩn section "THEO DÕI CHÚNG TÔI" vì chưa có URL social thực tế
                   → tránh href="#" gây bẫy UX và penalize SEO
          */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <span className="text-base font-bold text-white">
                  {APP_NAME}
                </span>
                <p className="text-[10px] text-slate-500">Nền tảng tài nguyên AI</p>
              </div>
            </Link>
            <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
              Khám phá và sử dụng các sản phẩm AI chất lượng cao: Chatbot, Workflow,
              Prompt, Công cụ AI. Tạo video chuyên nghiệp với AI hàng đầu Việt Nam.
            </p>
          </div>

          {/* Column: Khám phá
              Fix: Chỉ để link đúng với href thực tế, bỏ "Bảng giá" → /about (sai)
          */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              Khám phá
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "Chatbot AI", href: "/products?productType=CHATBOT" },
                { label: "Workflow AI", href: "/products?productType=WORKFLOW" },
                { label: "Prompt miễn phí", href: "/prompts" },
                { label: "Tạo Video AI", href: "/workflows" },
                { label: "Blog", href: "/blog" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 hover:text-violet-400 transition-colors flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-slate-700 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column: Thông tin — Giờ có trang /privacy và /terms thực tế */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <svg className="h-3.5 w-3.5 text-violet-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
              </svg>
              Thông tin
            </h3>
            <ul className="space-y-2.5">
              {[
                { label: "Giới thiệu", href: "/about" },
                { label: "Hướng dẫn AI", href: "/blog" },
                { label: "Chính sách bảo mật", href: "/privacy" },
                { label: "Điều khoản sử dụng", href: "/terms" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-500 hover:text-violet-400 transition-colors flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-slate-700 shrink-0" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright + legal links */}
        <div className="mt-8 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">
            © {currentYear} {APP_NAME}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="text-xs text-slate-600 hover:text-violet-400 transition-colors">
              Chính sách bảo mật
            </Link>
            <span className="text-slate-700">·</span>
            <Link href="/terms" className="text-xs text-slate-600 hover:text-violet-400 transition-colors">
              Điều khoản sử dụng
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

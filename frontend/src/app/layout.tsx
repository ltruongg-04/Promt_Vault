import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { QueryProvider } from "@/lib/queryProvider";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: {
    default: "PromptVault — Nền tảng tài nguyên AI",
    template: "%s | PromptVault",
  },
  description:
    "Khám phá và mua sản phẩm số AI: Chatbot, Workflow, Prompt, Công cụ AI. Thư viện Prompt miễn phí hàng đầu Việt Nam.",
  keywords: [
    "AI",
    "Prompt",
    "Chatbot",
    "Workflow",
    "Công cụ AI",
    "PromptVault",
  ],
  authors: [{ name: "PromptVault" }],
  openGraph: {
    title: "PromptVault — Nền tảng tài nguyên AI",
    description:
      "Khám phá và mua sản phẩm số AI: Chatbot, Workflow, Prompt, Công cụ AI.",
    type: "website",
    locale: "vi_VN",
    siteName: "PromptVault",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
        <QueryProvider>
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              className: "rounded-xl",
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}

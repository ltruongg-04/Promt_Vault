import { APP_NAME } from "@/constants";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900">
      <div className="text-center space-y-6 px-4">
        {/* Logo / Brand */}
        <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">P</span>
          </div>
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {APP_NAME}
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-white max-w-2xl leading-tight">
          Nền tảng
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {" "}
            Tài nguyên AI
          </span>
        </h1>

        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
          Khám phá Chatbot, Workflow, Prompt và Công cụ AI. Thư viện Prompt miễn
          phí hàng đầu Việt Nam.
        </p>

        {/* Status badges */}
        <div className="flex flex-wrap gap-3 justify-center mt-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Backend API Ready
          </span>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Frontend Ready
          </span>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Database Ready (12 tables)
          </span>
        </div>

        <p className="text-sm text-slate-500 dark:text-slate-500 mt-4">
          Phase 1 Complete — Đang phát triển Phase 2: Authentication
        </p>
      </div>
    </main>
  );
}

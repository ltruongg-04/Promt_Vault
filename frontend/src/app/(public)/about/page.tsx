import Link from "next/link";
import PublicLayout from "@/components/common/PublicLayout";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/constants";
import {
  Sparkles,
  Target,
  Users,
  Heart,
  Zap,
  Globe,
  ArrowRight,
} from "lucide-react";

export default function AboutPage() {
  return (
    <PublicLayout>
      
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-purple-950 text-white py-20">
          <div className="absolute inset-0">
            <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/15 rounded-full blur-3xl" />
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl" />
          </div>
          <div className="relative mx-auto max-w-4xl px-4 text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-extrabold">
              Về{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {APP_NAME}
              </span>
            </h1>
            <p className="text-lg text-blue-100/80 max-w-2xl mx-auto">
              Chúng tôi tin rằng AI sẽ thay đổi cách con người làm việc và sáng tạo.
              {APP_NAME} ra đời để mang sức mạnh đó đến gần hơn với tất cả mọi người.
            </p>
          </div>
        </section>

        {/* Mission */}
        <section className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-sm font-medium">
                  <Target className="h-4 w-4" />
                  Sứ mệnh
                </div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
                  Democratize AI for Everyone
                </h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {APP_NAME} là nền tảng chia sẻ và kinh doanh tài nguyên AI hàng đầu Việt Nam.
                  Chúng tôi kết nối những người sáng tạo AI tài năng với cộng đồng người dùng
                  đang tìm kiếm giải pháp thông minh cho công việc hàng ngày.
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Từ Prompt miễn phí đến Chatbot tùy chỉnh, Workflow tự động hóa —
                  tất cả đều được kiểm duyệt chất lượng trước khi đến tay người dùng.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-100 dark:border-blue-800/30">
                  <Sparkles className="h-8 w-8 text-blue-600 dark:text-blue-400 mb-3" />
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">AI</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Sản phẩm AI chất lượng</p>
                </div>
                <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-50 to-cyan-50 dark:from-emerald-900/20 dark:to-cyan-900/20 border border-emerald-100 dark:border-emerald-800/30">
                  <Zap className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mb-3" />
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Fast</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Triển khai nhanh chóng</p>
                </div>
                <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-100 dark:border-amber-800/30">
                  <Globe className="h-8 w-8 text-amber-600 dark:text-amber-400 mb-3" />
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">VN</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Made in Vietnam</p>
                </div>
                <div className="p-6 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-900/20 dark:to-pink-900/20 border border-rose-100 dark:border-rose-800/30">
                  <Heart className="h-8 w-8 text-rose-600 dark:text-rose-400 mb-3" />
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Free</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Nhiều tài nguyên miễn phí</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 bg-slate-50 dark:bg-slate-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                Giá trị cốt lõi
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center space-y-4 p-6">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <Target className="h-7 w-7 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Chất lượng trên hết
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Mọi sản phẩm đều qua kiểm duyệt nghiêm ngặt, đảm bảo giá trị thực sự cho người dùng.
                </p>
              </div>
              <div className="text-center space-y-4 p-6">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <Users className="h-7 w-7 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Cộng đồng là trung tâm
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Xây dựng ecosystem nơi creator và người dùng cùng phát triển, chia sẻ và học hỏi.
                </p>
              </div>
              <div className="text-center space-y-4 p-6">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <Heart className="h-7 w-7 text-emerald-600 dark:text-emerald-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Tiếp cận cho mọi người
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Luôn duy trì thư viện tài nguyên miễn phí để AI không còn là đặc quyền của số ít.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-[oklch(0.15_0.06_280)] via-[oklch(0.13_0.05_300)] to-[oklch(0.15_0.06_320)]">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/15 border border-violet-500/20 text-xs font-medium text-violet-300 mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Bắt đầu ngay hôm nay
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4 leading-tight">
              Sẵn sàng trải nghiệm{" "}
              <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                sức mạnh AI?
              </span>
            </h2>
            <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
              Khám phá hàng trăm công cụ AI, prompt miễn phí và workflow tự động được kiểm duyệt chất lượng.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link href="/products">
                <Button className="h-12 px-8 bg-white text-slate-900 hover:bg-slate-100 font-semibold rounded-xl shadow-lg shadow-white/10 transition-all hover:scale-105">
                  Khám phá sản phẩm
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/prompts">
                <Button variant="outline" className="h-12 px-8 border-white/20 text-white hover:bg-white/10 hover:border-white/30 rounded-xl font-medium">
                  <Zap className="mr-2 h-5 w-5 text-amber-400" />
                  Prompt miễn phí
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}

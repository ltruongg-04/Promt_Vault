import PublicLayout from "@/components/common/PublicLayout";
import Link from "next/link";
import { Shield, Mail, Phone, ArrowLeft } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Chính sách bảo mật của PromptVault — cách chúng tôi thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn.",
};

const LAST_UPDATED = "01/08/2026";

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">

          {/* Back */}
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-violet-400 transition-colors mb-8"
          >
            <ArrowLeft className="h-4 w-4" />
            Về trang chủ
          </Link>

          {/* Header */}
          <div className="flex items-start gap-4 mb-8">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 border border-violet-500/20 flex items-center justify-center shrink-0">
              <Shield className="h-6 w-6 text-violet-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Chính sách bảo mật</h1>
              <p className="text-sm text-slate-500 mt-1">Cập nhật lần cuối: {LAST_UPDATED}</p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-8 text-slate-300 leading-relaxed">

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">1. Giới thiệu</h2>
              <p>
                Chào mừng bạn đến với <strong className="text-white">PromptVault</strong> — nền tảng cung cấp tài nguyên AI chất lượng cao tại Việt Nam.
                Chúng tôi cam kết bảo vệ quyền riêng tư và thông tin cá nhân của bạn.
              </p>
              <p>
                Chính sách này mô tả cách PromptVault thu thập, sử dụng, lưu trữ và bảo vệ thông tin
                của bạn khi bạn sử dụng dịch vụ tại website <strong className="text-white">promptvault.vn</strong>.
              </p>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">2. Thông tin chúng tôi thu thập</h2>
              <p>Chúng tôi có thể thu thập các loại thông tin sau:</p>
              <ul className="space-y-2 pl-1">
                {[
                  "Thông tin đăng ký tài khoản: Họ tên, địa chỉ email, số điện thoại",
                  "Thông tin thanh toán: Lịch sử giao dịch, phương thức thanh toán (không lưu trữ thông tin thẻ)",
                  "Thông tin sử dụng: Sản phẩm đã xem, đã mua, đã yêu thích",
                  "Thông tin kỹ thuật: Địa chỉ IP, loại trình duyệt, thiết bị truy cập",
                  "Dữ liệu công cụ AI: Ảnh/tệp bạn tải lên để sử dụng tính năng Tạo Video AI",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">3. Mục đích sử dụng thông tin</h2>
              <p>Thông tin được thu thập nhằm các mục đích sau:</p>
              <ul className="space-y-2 pl-1">
                {[
                  "Xử lý đơn hàng và cấp quyền truy cập sản phẩm sau thanh toán",
                  "Gửi email xác nhận đơn hàng, hóa đơn và thông báo quan trọng",
                  "Cải thiện chất lượng dịch vụ và trải nghiệm người dùng",
                  "Ngăn chặn gian lận và bảo vệ an ninh hệ thống",
                  "Liên hệ hỗ trợ kỹ thuật khi cần thiết",
                  "Gửi thông tin khuyến mãi (chỉ khi bạn đã đồng ý nhận)",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">4. Bảo mật thông tin</h2>
              <p>
                Chúng tôi áp dụng các biện pháp bảo mật kỹ thuật và tổ chức phù hợp để bảo vệ thông tin của bạn:
              </p>
              <ul className="space-y-2 pl-1">
                {[
                  "Mật khẩu được mã hóa bằng thuật toán BCrypt — không ai kể cả nhân viên có thể xem mật khẩu của bạn",
                  "Kết nối HTTPS được mã hóa toàn bộ",
                  "Token xác thực có thời hạn và được làm mới định kỳ",
                  "Dữ liệu thanh toán xử lý qua cổng VNPay/MoMo được bảo mật theo tiêu chuẩn PCI-DSS",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">5. Chia sẻ thông tin với bên thứ ba</h2>
              <p>
                Chúng tôi <strong className="text-white">không bán</strong> thông tin cá nhân của bạn cho bên thứ ba.
                Thông tin chỉ được chia sẻ trong các trường hợp:
              </p>
              <ul className="space-y-2 pl-1">
                {[
                  "Với cổng thanh toán VNPay/MoMo để xử lý giao dịch",
                  "Theo yêu cầu của cơ quan pháp luật có thẩm quyền",
                  "Bảo vệ quyền lợi hợp pháp của PromptVault và người dùng",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">6. Quyền của bạn</h2>
              <p>Bạn có quyền:</p>
              <ul className="space-y-2 pl-1">
                {[
                  "Truy cập và xem thông tin cá nhân đang được lưu trữ",
                  "Yêu cầu chỉnh sửa hoặc cập nhật thông tin không chính xác",
                  "Yêu cầu xóa tài khoản và toàn bộ dữ liệu liên quan",
                  "Từ chối nhận email marketing bất kỳ lúc nào",
                  "Khiếu nại về cách xử lý dữ liệu của chúng tôi",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">7. Cookie</h2>
              <p>
                Chúng tôi sử dụng cookie và công nghệ tương tự để duy trì phiên đăng nhập, ghi nhớ
                tùy chọn và phân tích lưu lượng truy cập. Bạn có thể kiểm soát cookie thông qua
                cài đặt trình duyệt, tuy nhiên một số tính năng có thể không hoạt động đúng nếu
                tắt cookie hoàn toàn.
              </p>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">8. Thay đổi chính sách</h2>
              <p>
                Chúng tôi có thể cập nhật Chính sách bảo mật này theo thời gian. Mọi thay đổi quan
                trọng sẽ được thông báo qua email hoặc thông báo trên website. Ngày cập nhật lần cuối
                luôn được hiển thị ở đầu trang này.
              </p>
            </section>

            {/* Contact */}
            <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/5 to-purple-500/5 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">9. Liên hệ</h2>
              <p>Nếu bạn có bất kỳ câu hỏi nào về chính sách bảo mật này, vui lòng liên hệ:</p>
              <div className="space-y-2">
                <a
                  href="mailto:support@promptvault.vn"
                  className="flex items-center gap-2.5 text-sm text-violet-400 hover:text-violet-300 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  support@promptvault.vn
                </a>
                <p className="flex items-center gap-2.5 text-sm text-slate-400">
                  <Phone className="h-4 w-4" />
                  [Số điện thoại / Zalo hỗ trợ]
                </p>
              </div>
            </section>

          </div>

          {/* Footer nav */}
          <div className="mt-10 pt-6 border-t border-white/[0.06] flex items-center justify-between text-sm text-slate-500">
            <Link href="/terms" className="hover:text-violet-400 transition-colors">
              Điều khoản sử dụng →
            </Link>
            <Link href="/" className="hover:text-violet-400 transition-colors">
              Về trang chủ
            </Link>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}

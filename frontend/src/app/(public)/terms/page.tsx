import PublicLayout from "@/components/common/PublicLayout";
import Link from "next/link";
import { FileText, ArrowLeft, Mail } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng dịch vụ PromptVault — quyền và nghĩa vụ của người dùng khi sử dụng nền tảng.",
};

const LAST_UPDATED = "01/08/2026";

export default function TermsPage() {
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
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20 flex items-center justify-center shrink-0">
              <FileText className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Điều khoản sử dụng</h1>
              <p className="text-sm text-slate-500 mt-1">Cập nhật lần cuối: {LAST_UPDATED}</p>
            </div>
          </div>

          {/* Intro */}
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 mb-8">
            <p className="text-sm text-amber-300 leading-relaxed">
              <strong>Lưu ý quan trọng:</strong> Bằng cách đăng ký và sử dụng dịch vụ của PromptVault,
              bạn xác nhận đã đọc, hiểu và đồng ý với toàn bộ các điều khoản dưới đây.
              Nếu bạn không đồng ý với bất kỳ điều khoản nào, vui lòng không sử dụng dịch vụ.
            </p>
          </div>

          <div className="space-y-6 text-slate-300 leading-relaxed">

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">1. Định nghĩa</h2>
              <ul className="space-y-2 text-sm">
                {[
                  ['"PromptVault"', 'nền tảng cung cấp tài nguyên AI số tại website promptvault.vn'],
                  ['"Người dùng"', 'cá nhân hoặc tổ chức đăng ký và sử dụng dịch vụ'],
                  ['"Sản phẩm số"', 'bao gồm Prompt, Workflow AI, Chatbot, Công cụ AI, Khóa học và các nội dung kỹ thuật số khác'],
                  ['"Thư viện"', 'kho lưu trữ sản phẩm số đã mua/kích hoạt của người dùng'],
                ].map(([term, def], i) => (
                  <li key={i} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                    <span><strong className="text-white">{term}</strong>: {def}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">2. Điều kiện sử dụng dịch vụ</h2>
              <p className="text-sm">Để sử dụng đầy đủ dịch vụ, bạn phải:</p>
              <ul className="space-y-2 text-sm">
                {[
                  "Từ 18 tuổi trở lên hoặc có sự đồng ý của người giám hộ hợp pháp",
                  "Cung cấp thông tin đăng ký trung thực, chính xác và đầy đủ",
                  "Bảo mật thông tin tài khoản và chịu trách nhiệm về mọi hoạt động dưới tài khoản",
                  "Không chia sẻ thông tin tài khoản với người khác",
                  "Tuân thủ pháp luật Việt Nam và các điều khoản này",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">3. Quyền sở hữu trí tuệ</h2>
              <p className="text-sm">
                Tất cả nội dung trên PromptVault (bao gồm Prompt, Workflow, code, hình ảnh, video demo)
                đều được bảo hộ bản quyền. Khi mua sản phẩm, bạn được cấp phép sử dụng cá nhân hoặc
                thương mại (tùy theo từng sản phẩm), <strong className="text-white">không bao gồm</strong> quyền:
              </p>
              <ul className="space-y-2 text-sm">
                {[
                  "Bán lại, cho thuê hoặc chuyển nhượng cho bên thứ ba",
                  "Chia sẻ, đăng tải lên các nền tảng công khai dưới bất kỳ hình thức nào",
                  "Sử dụng để tạo sản phẩm cạnh tranh trực tiếp với PromptVault",
                  "Xóa hoặc che giấu thông tin bản quyền",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-red-400 shrink-0">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">4. Thanh toán và giá cả</h2>
              <ul className="space-y-2 text-sm">
                {[
                  "Giá hiển thị đã bao gồm tất cả các loại thuế/phí áp dụng",
                  "Thanh toán được xử lý qua cổng VNPay/MoMo an toàn",
                  "Đơn hàng được kích hoạt ngay sau khi xác nhận thanh toán thành công",
                  "PromptVault không lưu trữ thông tin thẻ ngân hàng của bạn",
                  "Khuyến mãi và mã giảm giá có thời hạn và không áp dụng hồi tố",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet-400 mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">5. Chính sách hoàn tiền & Bảo hành</h2>
              <div className="space-y-3 text-sm">
                <p>
                  Chúng tôi cam kết bảo hành sản phẩm trong vòng{" "}
                  <strong className="text-white">15 ngày</strong> kể từ ngày mua.
                  Chúng tôi sẽ hoàn tiền <strong className="text-white">100%</strong> nếu:
                </p>
                <ul className="space-y-2">
                  {[
                    "Sản phẩm không hoạt động đúng như mô tả",
                    "Lỗi phát sinh do hệ thống của PromptVault",
                    "Sản phẩm bị trùng lặp do lỗi thanh toán",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="text-emerald-400 shrink-0">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-slate-400 text-xs">
                  Chúng tôi <strong className="text-slate-300">không hoàn tiền</strong> trong trường hợp:
                  người dùng thay đổi quyết định, không đọc mô tả sản phẩm trước khi mua, hoặc đã tải
                  xuống/sử dụng tài nguyên.
                </p>
              </div>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">6. Hành vi bị cấm</h2>
              <p className="text-sm">Người dùng nghiêm cấm thực hiện các hành vi sau:</p>
              <ul className="space-y-2 text-sm">
                {[
                  "Tạo nhiều tài khoản để lạm dụng chính sách miễn phí hoặc khuyến mãi",
                  "Hack, can thiệp trái phép vào hệ thống hoặc cơ sở dữ liệu",
                  "Đăng nội dung sai sự thật, phỉ báng, xúc phạm trong phần đánh giá",
                  "Sử dụng dịch vụ để tạo nội dung vi phạm pháp luật",
                  "Phát tán phần mềm độc hại thông qua tính năng upload",
                  "Cào dữ liệu (web scraping) có hệ thống từ nền tảng",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-red-400 shrink-0">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-sm text-slate-400">
                Vi phạm có thể dẫn đến đình chỉ hoặc xóa tài khoản vĩnh viễn mà không cần hoàn tiền.
              </p>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">7. Giới hạn trách nhiệm</h2>
              <p className="text-sm">
                PromptVault không chịu trách nhiệm về bất kỳ tổn thất gián tiếp nào phát sinh từ việc
                sử dụng hoặc không thể sử dụng dịch vụ, bao gồm nhưng không giới hạn: mất lợi nhuận
                kinh doanh, mất dữ liệu, hoặc thiệt hại về danh tiếng.
              </p>
              <p className="text-sm">
                Chúng tôi không đảm bảo dịch vụ hoạt động liên tục 100% thời gian và có quyền bảo trì
                hệ thống theo thông báo trước.
              </p>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">8. Chấm dứt dịch vụ</h2>
              <p className="text-sm">
                PromptVault có quyền đình chỉ hoặc chấm dứt tài khoản của bạn nếu phát hiện vi phạm
                điều khoản này. Người dùng có thể xóa tài khoản bất kỳ lúc nào bằng cách liên hệ
                bộ phận hỗ trợ.
              </p>
            </section>

            <section className="rounded-2xl border border-white/[0.06] bg-[oklch(0.13_0.02_280)] p-6 space-y-3">
              <h2 className="text-lg font-semibold text-white">9. Luật áp dụng & Giải quyết tranh chấp</h2>
              <p className="text-sm">
                Điều khoản này được điều chỉnh theo <strong className="text-white">pháp luật Việt Nam</strong>.
                Mọi tranh chấp phát sinh ưu tiên giải quyết thông qua thương lượng và hòa giải.
                Trong trường hợp không thể hòa giải, tranh chấp sẽ được đưa ra tòa án có thẩm quyền tại Việt Nam.
              </p>
            </section>

            {/* Contact */}
            <section className="rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">10. Liên hệ</h2>
              <p className="text-sm">
                Mọi thắc mắc về Điều khoản sử dụng, vui lòng liên hệ:
              </p>
              <a
                href="mailto:support@promptvault.vn"
                className="flex items-center gap-2.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                <Mail className="h-4 w-4" />
                support@promptvault.vn
              </a>
            </section>

          </div>

          {/* Footer nav */}
          <div className="mt-10 pt-6 border-t border-white/[0.06] flex items-center justify-between text-sm text-slate-500">
            <Link href="/privacy" className="hover:text-violet-400 transition-colors">
              ← Chính sách bảo mật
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

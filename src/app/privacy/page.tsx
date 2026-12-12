import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description:
    "Chính sách bảo vệ dữ liệu học tập, kiểm soát truy cập Row Level Security (RLS), xuất bản sao dữ liệu JSON có giới hạn và yêu cầu xóa tài khoản trên Tôi Yêu Em Íc.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-[#F8FAFC] py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <BrandLogo variant="horizontal" size="sm" href="/" />
          <div className="flex items-center gap-3 text-xs font-medium">
            <Link
              href="/terms"
              className="text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
            >
              Điều khoản sử dụng
            </Link>
            <Link
              href="/login"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quay lại</span>
            </Link>
          </div>
        </div>

        <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
          <header className="space-y-2 border-b border-[#E2E8F0] pb-4">
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2563EB]">
              BẢO MẬT &amp; QUYỀN SỞ HỮU DỮ LIỆU
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Chính sách bảo mật — Tôi Yêu Em Íc
            </h1>
            <p className="text-xs font-mono text-[#475569]">
              Cập nhật nội dung kỹ thuật: 11/12/2026
            </p>
          </header>

          <section className="space-y-2 text-sm text-[#0F172A] leading-relaxed">
            <h2 className="text-base font-bold text-[#0F172A]">
              1. Dữ liệu chúng tôi lưu trữ
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-[#475569]">
              <li>
                Thông tin tài khoản cơ bản: địa chỉ email, tên hiển thị và điểm
                mục tiêu TOEIC bạn tự khai báo.
              </li>
              <li>
                Dữ liệu học tập: lịch sử phiên luyện tập, bài thi thử, sổ từ
                vựng cá nhân, lịch sử chấm thẻ FSRS và góp ý bạn chủ động gửi.
              </li>
              <li>
                Chúng tôi <strong className="text-[#0F172A]">không</strong> bán,
                cho thuê hoặc chia sẻ dữ liệu học tập cá nhân của bạn cho bên thứ
                ba vì mục đích quảng cáo.
              </li>
            </ul>
          </section>

          <section className="space-y-2 text-sm text-[#0F172A] leading-relaxed">
            <h2 className="text-base font-bold text-[#0F172A]">
              2. Bảo vệ kỹ thuật &amp; phân tách truy cập (RLS)
            </h2>
            <p className="text-[#475569]">
              Mọi bảng dữ liệu người dùng trên PostgreSQL đều bật Row Level
              Security (RLS) bảo đảm mỗi tài khoản chỉ đọc và thao tác được dữ
              liệu thuộc <code className="font-mono text-xs bg-[#F1F5F9] px-1.5 py-0.5 rounded">auth.uid()</code>{" "}
              theo chính sách phân quyền. Phiên đăng nhập sử dụng cookie của
              Supabase SSR. Các bài luyện và bài thi chính thức được chấm phía
              máy chủ; bài mẫu tự luyện có thể chấm ngay trên thiết bị.
            </p>
          </section>

          <section className="space-y-2 text-sm text-[#0F172A] leading-relaxed">
            <h2 className="text-base font-bold text-[#0F172A]">
              3. Quyền xuất dữ liệu và xóa vĩnh viễn tài khoản
            </h2>
            <p className="text-[#475569]">
              Trong trang{" "}
              <Link href="/profile" className="text-[#2563EB] underline underline-offset-2">
                Hồ sơ (/profile)
              </Link>
              , bạn có thể tải bản sao JSON gồm hồ sơ, sổ từ, lịch ôn FSRS,
              phiên luyện, lượt trả lời, kết quả thi, góp ý, báo lỗi và danh mục
              sự kiện cá nhân. Giới hạn 100.000 bản ghi và 20 MiB; nếu vượt giới hạn
              hoặc không đọc đủ dữ liệu, hệ thống báo lỗi thay vì trả bản xuất
              thiếu. Bản xuất không gồm token, kho đáp án, metadata chưa được
              thẩm định, dữ liệu chỉ có trên thiết bị hoặc bản sao lưu. Bạn cũng
              có thể yêu cầu xóa tài khoản và dữ liệu liên kết đang hoạt động;
              chính sách lưu giữ bản sao lưu và nhà cung cấp vẫn cần xác định.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed text-[#475569]">
            <h2 className="text-base font-bold text-[#0F172A]">4. Dịch vụ bên ngoài và xử lý tại thiết bị</h2>
            <p>Đăng nhập và lưu dữ liệu dùng Supabase. Khi tra từ hoặc yêu cầu phát âm qua dịch vụ từ xa, từ/cụm từ hoặc văn bản cần đọc có thể được gửi tới dịch vụ từ điển và tổng hợp giọng nói. Tính năng nhận dạng giọng nói của trình duyệt có thể sử dụng dịch vụ của nhà cung cấp trình duyệt; không nên đọc thông tin riêng tư vào tính năng này.</p>
            <p>Listening Studio dùng giọng tiếng Anh cục bộ nếu có, không gửi bài chép chính tả lên máy chủ. Nội dung tự giải thích trong gia sư theo quy tắc chỉ tồn tại trong phiên giao diện. Tùy chọn học và tiến độ tự luyện lưu trong bộ nhớ trình duyệt. Nếu chủ động sao lưu trong mục Đồng bộ tiến độ, bản tiến độ tự luyện được lưu riêng theo tài khoản trên Supabase, có trong bản xuất dữ liệu và được xóa cùng tài khoản. Bản cục bộ trên thiết bị có thể còn tồn tại.</p>
          </section>

          <footer className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
            <span>Tôi Yêu Em Íc — Học TOEIC Dễ Dàng</span>
            <Link
              href="/terms"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Đọc Điều khoản sử dụng →
            </Link>
          </footer>
        </article>
      </div>
    </div>
  );
}

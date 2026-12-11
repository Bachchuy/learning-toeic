"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/brand-logo";
import { FeedbackModal } from "@/features/feedback/components/feedback-modal";
import { MessageSquarePlus } from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: (active: boolean) => React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    name: "Hôm nay",
    href: "/",
    icon: (active) => (
      <svg
        className={`w-5 h-5 ${active ? "text-[#2563EB]" : "text-[#475569]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
        />
      </svg>
    ),
  },
  {
    name: "Lý thuyết",
    href: "/learn",
    icon: (active) => (
      <svg
        className={`w-5 h-5 ${active ? "text-[#2563EB]" : "text-[#475569]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M12 14l9-5-9-5-9 5 9 5z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
        />
      </svg>
    ),
  },
  {
    name: "Thi thử",
    href: "/exam",
    icon: (active) => (
      <svg
        className={`w-5 h-5 ${active ? "text-[#2563EB]" : "text-[#475569]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    name: "Từ vựng",
    href: "/vocab",
    icon: (active) => (
      <svg
        className={`w-5 h-5 ${active ? "text-[#2563EB]" : "text-[#475569]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
        />
      </svg>
    ),
  },
  {
    name: "Thống kê",
    href: "/stats",
    icon: (active) => (
      <svg
        className={`w-5 h-5 ${active ? "text-[#2563EB]" : "text-[#475569]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
  },
  {
    name: "Tôi",
    href: "/profile",
    icon: (active) => (
      <svg
        className={`w-5 h-5 ${active ? "text-[#2563EB]" : "text-[#475569]"}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={active ? 2.5 : 2}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
        />
      </svg>
    ),
  },
];

export function AppNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const area = pathname.startsWith("/learn") ? "grammar"
    : pathname.startsWith("/vocab") || pathname === "/review" ? "vocabulary"
    : pathname.startsWith("/listening") ? "listening"
    : pathname.startsWith("/exam") ? "exam"
    : pathname.startsWith("/profile") ? "profile"
    : pathname.startsWith("/stats") ? "analytics" : "default";

  // Ẩn Navigation hoàn toàn ở màn hình Focus làm bài: /practice/[id] (trừ /practice/new), /exam/[slug] (trừ /exam), /review, /login, /reset-password và trang pháp lý công khai
  const isFocusScreen =
    (pathname.startsWith("/practice/") && pathname !== "/practice/new") ||
    (pathname.startsWith("/exam/") && pathname !== "/exam") ||
    (/^\/learn\/[^/]+$/.test(pathname) && pathname !== "/learn/playground") ||
    pathname === "/review" ||
    pathname === "/login" ||
    pathname === "/reset-password" ||
    pathname === "/terms" ||
    pathname === "/privacy";

  if (isFocusScreen) {
    return (
      <main id="main-content" data-learning-area={area} className="learning-focus min-h-dvh w-full scrollbar-gutter-stable bg-[var(--color-bg-page)]">
        {children}
      </main>
    );
  }

  return (
    <div data-learning-area={area} className="learning-shell min-h-dvh w-full flex flex-col lg:flex-row">
      {/* ========================================================
          Desktop Left Sidebar (240px) - chỉ hiện trên màn hình lg+ (≥1024px)
          Sticky theo viewport h-dvh, không giật màn hình
          ======================================================== */}
      <aside
        aria-label="Điều hướng chính"
        className="learning-sidebar hidden lg:flex flex-col w-60 border-r border-[#E2E8F0] bg-white p-5 sticky top-0 h-dvh shrink-0 select-none justify-between overflow-y-auto"
      >
        <div>
          {/* Brand Header */}
          <div className="mb-8 px-2">
            <BrandLogo variant="horizontal" size="md" href="/" priority />
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1" aria-label="Các khu học tập">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  aria-current={active ? "page" : undefined}
                  className={`learning-nav-link flex min-h-11 items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
                    active
                      ? "bg-[var(--color-primary-subtle)] text-[var(--color-primary-default)] font-semibold"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {/* Active left-bar */}
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[var(--color-primary-default)] rounded-r-full"
                      aria-hidden="true"
                    />
                  )}
                  {item.icon(active)}
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom App Info + Feedback Trigger (pb-11 tránh đè lên floating badge góc trái dưới) */}
        <div className="space-y-3 shrink-0 pb-11">
          <div className="pb-3 border-b border-[#E2E8F0] px-2 text-xs text-[#475569] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Link href="/terms" className="hover:text-[#0F172A] hover:underline">
                Điều khoản
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/privacy" className="hover:text-[#0F172A] hover:underline">
                Bảo mật
              </Link>
            </div>
            <span className="text-[11px] font-mono text-[#475569]">ETS 2026</span>
          </div>

          <button
            type="button"
            onClick={() => setIsFeedbackOpen(true)}
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4 text-[#475569]" aria-hidden="true" />
            <span>Góp ý &amp; Báo lỗi</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (h-13 / 52px) - hiện trên mobile/tablet (<1024px) */}
      <header className="learning-mobile-header lg:hidden sticky top-0 z-30 bg-white border-b border-[#E2E8F0] px-4 h-13 flex items-center justify-between shrink-0">
        <BrandLogo variant="horizontal" size="sm" href="/" priority />
        <button
          type="button"
          onClick={() => setIsFeedbackOpen(true)}
          aria-label="Mở hộp góp ý"
          className="min-h-[44px] px-2.5 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
          <span>Góp ý</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 min-w-0 min-h-dvh scrollbar-gutter-stable w-full px-4 py-4 sm:px-6 lg:px-8 lg:py-8 pb-24 lg:pb-12">
        <div className="learning-page max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* ========================================================
          Mobile Bottom Navigation Bar (56px + Safe Area) - hiện trên mobile/tablet (<1024px)
          Vùng chạm chuẩn ≥44px, hỗ trợ iPhone home indicator
          ======================================================== */}
      <nav
        aria-label="Điều hướng di động"
        className="learning-mobile-nav lg:hidden fixed bottom-0 left-0 right-0 h-[calc(3.5rem+env(safe-area-inset-bottom,0px))] pb-[env(safe-area-inset-bottom,0px)] bg-white border-t border-[#E2E8F0] grid grid-cols-6 items-center z-40 px-1 shadow-sm"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              aria-current={active ? "page" : undefined}
              className={`learning-nav-link flex flex-col items-center justify-center min-w-0 w-full h-full py-1 text-[11px] font-medium transition-colors ${
                active ? "text-[#2563EB] font-semibold" : "text-[#475569]"
              }`}
            >
              <div className="flex items-center justify-center h-6">
                {item.icon(active)}
              </div>
              <span className="mt-0.5 truncate max-w-full px-0.5">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
      />
    </div>
  );
}

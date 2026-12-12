import { Suspense } from "react";
import type { Metadata } from "next";
import "@fontsource/be-vietnam-pro/latin-400.css";
import "@fontsource/be-vietnam-pro/vietnamese-400.css";
import "@fontsource/be-vietnam-pro/latin-ext-400.css";
import "@fontsource/be-vietnam-pro/latin-500.css";
import "@fontsource/be-vietnam-pro/vietnamese-500.css";
import "@fontsource/be-vietnam-pro/latin-ext-500.css";
import "@fontsource/be-vietnam-pro/latin-600.css";
import "@fontsource/be-vietnam-pro/vietnamese-600.css";
import "@fontsource/be-vietnam-pro/latin-ext-600.css";
import "@fontsource/be-vietnam-pro/latin-700.css";
import "@fontsource/be-vietnam-pro/vietnamese-700.css";
import "@fontsource/be-vietnam-pro/latin-ext-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import { AppNav } from "@/components/layout/app-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | Tôi Yêu Em Íc",
    default: "Tôi Yêu Em Íc — Học TOEIC Dễ Dàng",
  },
  description:
    "Hệ thống luyện thi TOEIC thích ứng với mô hình Adaptive Rolling Mastery và ghi nhớ ngắt quãng FSRS khoa học.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/brand/logo-icon.png", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className="antialiased"
    >
      <body className="min-h-dvh flex flex-col bg-[var(--color-bg-page)] text-[var(--color-text-primary)] font-sans">
        <AppNav>
          <Suspense
            fallback={
              <div className="flex-1 w-full min-h-[400px] flex flex-col items-center justify-center p-8 text-sm text-[var(--color-text-secondary)] gap-3">
                <div className="w-6 h-6 border-2 border-[var(--color-primary-default)] border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                <span>Đang tải nội dung...</span>
              </div>
            }
          >
            {children}
          </Suspense>
        </AppNav>
      </body>
    </html>
  );
}

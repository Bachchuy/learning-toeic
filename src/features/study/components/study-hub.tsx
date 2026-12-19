import Link from "next/link";
import {
  ArrowRight,
  BookOpenText,
  ClipboardCheck,
  FileText,
  Headphones,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const STUDY_DESTINATIONS = [
  {
    href: "/learn",
    title: "Học ngữ pháp",
    description: "Ôn 16 chủ điểm ngữ pháp TOEIC theo lộ trình.",
    Icon: BookOpenText,
  },
  {
    href: "/listening",
    title: "Luyện nghe",
    description: "Luyện nghe và chép chính tả trong Listening Studio.",
    Icon: Headphones,
  },
  {
    href: "/exam",
    title: "Thi thử TOEIC",
    description: "Chọn đề thi Reading hoặc Listening để tự đánh giá.",
    Icon: FileText,
  },
];

export function StudyHub() {
  return (
    <section aria-labelledby="study-hub-title" className="mx-auto max-w-4xl space-y-7 py-2 sm:py-4">
      <header className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-text-secondary">
          Khu học tập
        </p>
        <h1 id="study-hub-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          Học TOEIC theo mục tiêu
        </h1>
        <p className="text-sm leading-6 text-text-secondary sm:text-base">
          Chọn một hoạt động để bắt đầu. Tiến độ và lịch ôn từ vựng vẫn được quản lý riêng trong các khu tương ứng.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <section aria-labelledby="practice-start-title" className="space-y-4 rounded-xl border border-border-default bg-white p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-subtle text-primary" aria-hidden="true">
              <ClipboardCheck className="size-5" />
            </span>
            <div className="space-y-1">
              <h2 id="practice-start-title" className="text-lg font-bold">Luyện đề Reading</h2>
              <p className="text-sm leading-6 text-text-secondary">
                Chọn Part 5, 6 hoặc 7 và bắt đầu với số câu phù hợp.
              </p>
            </div>
          </div>
          <Link href="/practice/new" className={buttonVariants({ variant: "primary", size: "cta", className: "w-full sm:w-fit" })}>
            Bắt đầu luyện Reading <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>

        <section aria-labelledby="other-study-title" className="space-y-2">
          <h2 id="other-study-title" className="px-1 text-sm font-semibold text-text-secondary">
            Các cách học khác
          </h2>
          <ul className="divide-y divide-border-default rounded-xl border border-border-default bg-white px-4">
            {STUDY_DESTINATIONS.map(({ href, title, description, Icon }) => (
              <li key={href}>
                <Link href={href} className="group flex min-h-16 items-center gap-3 py-3 focus-visible:rounded-md">
                  <Icon className="size-5 shrink-0 text-text-secondary" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-text-primary">{title}</span>
                    <span className="mt-0.5 block text-sm leading-5 text-text-secondary">{description}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-text-secondary group-hover:text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}

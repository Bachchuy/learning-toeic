import { requireUser } from "@/shared/auth";
import Link from "next/link";
import { cookies } from "next/headers";
import { IT_REVIEW_COOKIE } from "@/core/review-scope";
import { buttonVariants } from "@/components/ui/button";
import {
  getVocabListAction,
  getNotebooksAction,
  getCuratedDecksAction,
} from "@/features/vocab/actions";
import { VocabListView } from "@/features/vocab/components/vocab-list-view";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sổ từ vựng cá nhân",
  description: "Quản lý và ôn tập từ vựng Part 5 theo thuật toán ghi nhớ ngắt quãng FSRS",
};

export default async function VocabPage() {
  await requireUser({ redirectTo: "/vocab" });

  const [{ entries, dueCount, error }, notebooks, { decks: curatedDecks, error: deckError }] =
    await Promise.all([
      getVocabListAction(),
      getNotebooksAction(),
      getCuratedDecksAction(),
    ]);

  if (error || deckError) {
    return (
      <section className="mx-auto max-w-2xl space-y-4 rounded-lg border border-[#E2E8F0] bg-white p-6">
        <h1 className="text-2xl font-bold">Sổ từ vựng</h1>
        <p role="alert" className="text-sm text-[#BE123C]">Chưa thể tải đầy đủ dữ liệu. Từ vựng của bạn không bị xóa.</p>
        <Link href="/vocab" prefetch={false} className={buttonVariants({ variant: "primary", size: "cta" })}>Thử lại</Link>
      </section>
    );
  }

  return (
    <VocabListView
      initialEntries={entries}
      initialItPreference={(await cookies()).get(IT_REVIEW_COOKIE)?.value}
      initialDueCount={dueCount}
      initialNotebooks={notebooks}
      initialCuratedDecks={curatedDecks}
    />
  );
}

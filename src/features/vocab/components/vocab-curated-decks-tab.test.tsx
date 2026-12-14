import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { VocabCuratedDecksTab } from "./vocab-curated-decks-tab";

describe("approved-only library", () => {
  it("keeps existing notebooks available without offering unapproved imports", () => {
    const html = renderToStaticMarkup(
      <VocabCuratedDecksTab
        curatedDecks={[]}
        totalCuratedCards={0}
        ownedNotebooks={[{ id: "sample", name: "Sổ học cũ" }]}
        deckImportError={null}
        importingDeckId={null}
        onDismissError={vi.fn()}
        onStartDeck={vi.fn()}
        onOpenNotebookInMyVocab={vi.fn()}
      />
    );
    expect(html).toContain("Chưa có bộ thẻ nào được duyệt");
    expect(html).toContain("Sổ học cũ");
    expect(html).toContain("Xem danh sách từ trong Sổ từ cá nhân");
    expect(html).not.toMatch(/ĐỀ THI THẬT|BẮT ĐẦU HỌC BỘ THẺ|Tổng cộng 4/);
  });
});

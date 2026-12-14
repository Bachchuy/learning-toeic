import heldInventory from "../../../scripts/curated-hold.json";
import { createHash } from "node:crypto";
import { describe, it, expect, vi } from "vitest";
import {
  approvedCatalog,
  getCuratedDeckById,
  getCuratedDeckSummaries,
  summarizeDeck,
  type CuratedDeckMeta,
  type DeckApproval,
} from "./index";

vi.mock("@/shared/auth", () => ({
  getOptionalUser: vi.fn(() => {
    throw new Error("unexpected database access");
  }),
}));
vi.mock("@/features/practice/actions", () => ({ trackEventAction: vi.fn() }));
import { getOptionalUser } from "@/shared/auth";
import {
  getCuratedDecksAction,
  importCuratedDeckAction,
} from "@/features/vocab/actions";

const sample = {
  id: "fixture",
  title: "Synthetic",
  englishTitle: "Synthetic",
  subtitle: "",
  description: "",
  badge: "",
  badgeType: "primary",
  color: "#000000",
  icon: "book",
  totalCards: 3,
  items: ["one", "two", "three"].map((word, i) => ({
    word,
    part_of_speech: "",
    meaning: "fixture",
    phonetic: "",
    explanation: "",
    example: "",
    example_translation: "",
    topic: i === 2 ? " B " : "A",
  })),
} satisfies CuratedDeckMeta;

function fixture(deck: CuratedDeckMeta = sample): DeckApproval {
  return {
    status: "APPROVED",
    evidenceRef: "fixture-only",
    reviewer: "fixture-only",
    deck,
    sha256: createHash("sha256").update(JSON.stringify(deck)).digest("hex"),
  };
}

describe("Curated release boundary", () => {
  it("has no released snapshots and rejects stale UI or unknown IDs before database access", async () => {
    expect(heldInventory.map(({ id }) => id).sort()).toEqual(
      ["common-idioms", "essential-600", "ets-vocab", "it-vocab"]
    );
    expect(heldInventory.reduce((sum, row) => sum + row.rows, 0)).toBe(3233);
    for (const row of heldInventory) {
      expect(row.status).toBe("HOLD");
      expect(row.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(row.samples.length).toBeGreaterThanOrEqual(3);
      expect(() => approvedCatalog([fixture({ ...sample, id: row.id })])).toThrow();
    }
    expect(getCuratedDeckSummaries()).toEqual([]);
    expect(await getCuratedDecksAction()).toEqual({ decks: [] });
    for (const id of [
      "essential-600",
      "ets-vocab",
      "common-idioms",
      "it-vocab",
      "unknown",
      "",
    ]) {
      expect(getCuratedDeckById(id)).toBeUndefined();
      expect((await importCuratedDeckAction(id)).success).toBe(false);
    }
    expect(getOptionalUser).not.toHaveBeenCalled();
  });
  it("only releases signed-off, unaltered, non-ambiguous decks and separately reviewed media", () => {
    const valid = fixture();
    expect(approvedCatalog([valid])).toEqual([sample]);
    const media = fixture({
      ...sample,
      items: sample.items.map((item) => ({
        ...item,
        audio_url: "/sample.mp3",
      })),
    });
    for (const entry of [
      { ...valid, reviewer: " " },
      { ...valid, evidenceRef: "" },
      { ...valid, sha256: "bad" },
      { ...valid, deck: { ...sample, title: "Changed" } },
      fixture({ ...sample, id: "essential-600" }),
      fixture({ ...sample, totalCards: 7 }),
      fixture({
        ...sample,
        items: [sample.items[0], sample.items[0], sample.items[1]],
      }),
      media,
    ])
      expect(() => approvedCatalog([entry])).toThrow();
    expect(() => approvedCatalog([valid, valid])).toThrow();
    expect(
      approvedCatalog([{ ...media, mediaEvidenceRef: "fixture-only" }])
    ).toHaveLength(1);
  });
  it("summaries retain approved topic totals, without items or approval records", () => {
    const summary = summarizeDeck(sample);
    expect(summary).toMatchObject({
      id: sample.id,
      title: sample.title,
      totalCards: 3,
      topics: ["A", "B"],
      topicCounts: { A: 2, B: 1 },
    });
    expect(summary).not.toHaveProperty("items");
    expect(summary).not.toHaveProperty("evidenceRef");
    expect(
      Object.values(summary.topicCounts).reduce((sum, count) => sum + count, 0)
    ).toBe(sample.items.length);
  });
});

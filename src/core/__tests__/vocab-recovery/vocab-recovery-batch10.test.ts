import { describe, expect, it } from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH10.json";
import { CURATED_DECKS } from "@/data/curated-decks";
import { hasTemplateEnrichment, learningMetadata } from "../../vocab-content-quality";

describe("V02B batch 10 grounded property vocabulary", () => {
  const items = CURATED_DECKS.find(d => d.id === "essential-600")!.items;
  it("matches the ten source-grounded patches without rewriting examples or media", () => {
    expect(batch).toHaveLength(10);
    expect(new Set(batch.map(r => r.row)).size).toBe(10);
    for (const r of batch) {
      expect(items[r.row], r.word).toMatchObject({ word: r.word, part_of_speech: r.pos, topic: r.topic, ...r.patch });
      expect(Object.keys(r.patch)).not.toContain("example");
      expect(Object.keys(r.patch)).not.toContain("example_translation");
      expect(r.evidence).toBe("notebooklm-source-query-retrieved");
      expect(r.source_id).toBe("b2430a9f-299e-4c08-95ac-050a9bd7dfb7");
      expect(hasTemplateEnrichment({ synonyms: items[r.row].synonyms })).toBe(false);
      expect(learningMetadata({ synonyms: items[r.row].synonyms, word_family: items[r.row].word_families, collocations: items[r.row].collocations, usage_note: items[r.row].usage_note })?.collocations).toEqual(r.patch.collocations);
    }
  });
  it("retains counts and holds the two known translation issues for explicit correction", () => {
    expect(items).toHaveLength(615);
    expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
    expect(items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms})).length).toBeLessThanOrEqual(110);
    const pending=items.filter(x=>x.topic==="Property & Departments" && hasTemplateEnrichment({synonyms:x.synonyms})).map(x=>x.word);
    expect(pending.every(w=>["inconsiderately","lobby"].includes(w))).toBe(true);
    expect(items[162].usage_note).toContain("giới từ");
    expect(items[169].usage_note).toContain("opt for");
  });
});

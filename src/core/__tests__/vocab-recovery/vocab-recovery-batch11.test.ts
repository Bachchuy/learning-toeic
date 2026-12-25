import { describe, expect, it } from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH11.json";
import previous from "../../../../docs/data/vocab-recovery/V02B_BATCH10.json";
import { CURATED_DECKS } from "@/data/curated-decks";
import { hasTemplateEnrichment, learningMetadata } from "../../vocab-content-quality";

describe("V02B batch 11 source-grounded business vocabulary", () => {
  const items = CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
  it("applies 30 distinct source-linked patches without rewriting example pairs", () => {
    expect(batch).toHaveLength(30);
    expect(new Set([...previous,...batch].map(r=>r.row)).size).toBe(40);
    for(const r of batch) {
      expect(items[r.row],r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
      expect(Object.keys(r.patch)).not.toContain("example");
      expect(Object.keys(r.patch)).not.toContain("example_translation");
      expect(r.source_id).toBe("b2430a9f-299e-4c08-95ac-050a9bd7dfb7");
      expect(hasTemplateEnrichment({synonyms:items[r.row].synonyms})).toBe(false);
      expect(learningMetadata({synonyms:items[r.row].synonyms,word_family:items[r.row].word_families,collocations:items[r.row].collocations,usage_note:items[r.row].usage_note})?.collocations).toEqual(r.patch.collocations);
    }
    expect(batch.filter(r=>r.evidence==="notebooklm-context-query-retrieved").map(r=>r.word)).toEqual(["conference"]);
  });
  it("retains inventory and isolates the four held example defects",()=>{
    expect(items).toHaveLength(615);
    expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
    const pending=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
    expect(pending.length).toBeLessThanOrEqual(80);
    expect(pending.filter(x=>["Conference","Board Meeting & Committees","Invoice","Business Planning"].includes(x.topic)).every(x=>["get in touch","bring up","charge","impose"].includes(x.word))).toBe(true);
    expect(items[279].usage_note).toContain("không đếm được");
    expect(items[602].usage_note).toContain("dùng A thay B");
  });
});

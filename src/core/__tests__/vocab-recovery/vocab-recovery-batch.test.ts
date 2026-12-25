import {describe, it, expect} from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH01.json";
import {CURATED_DECKS} from "@/data/curated-decks";
import {hasTemplateEnrichment, learningMetadata} from "../../vocab-content-quality";

describe("V02B source correction ledger", () => {
  const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
  it("matches the exact indexed sense, source topic and authored corrections", () => {
    expect(batch).toHaveLength(17);
    expect(new Set(batch.map(r=>r.row)).size).toBe(batch.length);
    for (const r of batch) {
      const item=items[r.row];
      expect(item, r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
      expect(r.source).toBe("https://dictionary.cambridge.org/dictionary/english/"+r.word);
      expect(hasTemplateEnrichment({synonyms:item.synonyms})).toBe(false);
      expect(learningMetadata({synonyms:item.synonyms,word_family:item.word_families,collocations:item.collocations,usage_note:item.usage_note})?.collocations).toEqual(item.collocations);
    }
  });
  it("keeps all existing source rows and prevents known template regression", () => {
    expect(items).toHaveLength(615);
    expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
    expect(items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms})).length).toBeLessThanOrEqual(528);
  });
  it("keeps repaired examples paired with their authored translations", () => {
    const replaced=batch.filter(r=>r.patch.example);
    expect(replaced.map(r=>r.word)).toEqual(["deadline","budget","approach","value"]);
    for(const r of replaced) {
      expect(items[r.row].example).toBe(r.patch.example);
      expect(items[r.row].example_translation).toBe(r.patch.example_translation);
    }
  });
});

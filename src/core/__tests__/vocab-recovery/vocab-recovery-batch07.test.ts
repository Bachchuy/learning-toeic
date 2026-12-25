import {describe,it,expect} from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH07.json";
import first from "../../../../docs/data/vocab-recovery/V02B_BATCH01.json";
import second from "../../../../docs/data/vocab-recovery/V02B_BATCH02.json";
import third from "../../../../docs/data/vocab-recovery/V02B_BATCH03.json";
import fourth from "../../../../docs/data/vocab-recovery/V02B_BATCH04.json";
import fifth from "../../../../docs/data/vocab-recovery/V02B_BATCH05.json";
import sixth from "../../../../docs/data/vocab-recovery/V02B_BATCH06.json";
import {CURATED_DECKS} from "@/data/curated-decks";
import {hasTemplateEnrichment,learningMetadata} from "../../vocab-content-quality";
describe("V02B batch 07 hospitality and shopping vocabulary",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
 it("matches exact sense identity and authored content without overlaps",()=>{
  expect(batch).toHaveLength(67);
  expect(new Set([...first,...second,...third,...fourth,...fifth,...sixth,...batch].map(r=>r.row)).size).toBe(325);
  for(const r of batch){
   const item=items[r.row];
   expect(item,r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
   expect(hasTemplateEnrichment({synonyms:item.synonyms})).toBe(false);
   expect(learningMetadata({synonyms:item.synonyms,word_family:item.word_families,collocations:item.collocations,usage_note:item.usage_note})?.collocations).toEqual(item.collocations);
  }
 });
 it("preserves counts and clears known signatures from six selected topics",()=>{
  expect(items).toHaveLength(615);
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  const flagged=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
  expect(flagged.length).toBeLessThanOrEqual(220);
  expect(flagged.filter(x=>["Eating Out","Cooking As A Career","Ordering Lunch","Shopping","Hotels","Selecting A Restaurant"].includes(x.topic))).toEqual([]);
 });
 it("keeps paired examples and honest evidence distinctions",()=>{
  expect(batch.filter(r=>r.evidence==="dictionary-search-result-retrieved")).toHaveLength(14);
  expect(batch.filter(r=>r.evidence==="editorial-review-reference-pending")).toHaveLength(53);
  for(const r of batch){
   expect(Boolean(r.source)).toBe(r.evidence==="dictionary-search-result-retrieved");
   expect(items[r.row].example).toBe(r.patch.example);
   expect(items[r.row].example_translation).toBe(r.patch.example_translation);
   expect(r.patch.example.trim()).toBeTruthy();
   expect(r.patch.example_translation.trim()).toBeTruthy();
  }
  expect(items[139].example).toContain("forgot to bring");
  expect(items[499].usage_note).toContain("of/about");
  expect(items[500].usage_note).toContain("from V-ing");
 });
});

import {describe,it,expect} from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH06.json";
import first from "../../../../docs/data/vocab-recovery/V02B_BATCH01.json";
import second from "../../../../docs/data/vocab-recovery/V02B_BATCH02.json";
import third from "../../../../docs/data/vocab-recovery/V02B_BATCH03.json";
import fourth from "../../../../docs/data/vocab-recovery/V02B_BATCH04.json";
import fifth from "../../../../docs/data/vocab-recovery/V02B_BATCH05.json";
import {CURATED_DECKS} from "@/data/curated-decks";
import {hasTemplateEnrichment,learningMetadata} from "../../vocab-content-quality";
describe("V02B batch 06 transportation vocabulary",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
 it("matches 58 authored records with exact identity and no ledger overlap",()=>{
  expect(batch).toHaveLength(58);
  expect(new Set([...first,...second,...third,...fourth,...fifth,...batch].map(r=>r.row)).size).toBe(258);
  for(const r of batch){
   const item=items[r.row];
   expect(item,r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
   expect(hasTemplateEnrichment({synonyms:item.synonyms})).toBe(false);
   expect(learningMetadata({synonyms:item.synonyms,word_family:item.word_families,collocations:item.collocations,usage_note:item.usage_note})?.collocations).toEqual(item.collocations);
  }
 });
 it("preserves all rows and clears known signatures in five transport topics",()=>{
  expect(items).toHaveLength(615);
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  const flagged=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
  expect(flagged.length).toBeLessThanOrEqual(287);
  expect(flagged.filter(x=>["Car Rentals","Airlines","Shipping","General Travel","Trains"].includes(x.topic))).toEqual([]);
 });
 it("retains example pairs and separates retrieved from pending references",()=>{
  expect(batch.filter(r=>r.evidence==="dictionary-search-result-retrieved")).toHaveLength(17);
  expect(batch.filter(r=>r.evidence==="editorial-review-reference-pending")).toHaveLength(41);
  for(const r of batch){
   expect(Boolean(r.source)).toBe(r.evidence==="dictionary-search-result-retrieved");
   expect(items[r.row].example).toBe(r.patch.example);
   expect(items[r.row].example_translation).toBe(r.patch.example_translation);
   expect(r.patch.example.trim()).toBeTruthy();
   expect(r.patch.example_translation.trim()).toBeTruthy();
  }
  expect(items[348].usage_note).toContain("hạng thương gia");
  expect(items[427].usage_note).toContain("from V-ing");
  expect(items[472].usage_note).toContain("entitle someone to do something");
 });
});

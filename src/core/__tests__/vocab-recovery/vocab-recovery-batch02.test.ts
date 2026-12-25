import {describe,it,expect} from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH02.json";
import previous from "../../../../docs/data/vocab-recovery/V02B_BATCH01.json";
import {CURATED_DECKS} from "@/data/curated-decks";
import {hasTemplateEnrichment,learningMetadata} from "../../vocab-content-quality";
describe("V02B batch 02 recovery",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
 it("keeps distinct exact sense identities and all authored fields",()=>{
  expect(batch).toHaveLength(31);
  expect(new Set([...previous,...batch].map(r=>r.row)).size).toBe(48);
  for(const r of batch){
   const item=items[r.row];
   expect(item,r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
   expect(hasTemplateEnrichment({synonyms:item.synonyms})).toBe(false);
   expect(learningMetadata({synonyms:item.synonyms,word_family:item.word_families,collocations:item.collocations,usage_note:item.usage_note})?.collocations).toEqual(item.collocations);
  }
 });
 it("preserves all source counts and clears the known signatures in the three selected topics",()=>{
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  expect(items).toHaveLength(615);
  const flagged=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
  expect(flagged.length).toBeLessThanOrEqual(497);
  expect(flagged.filter(x=>["Renting and Leasing","Quality Control","Hiring and Training"].includes(x.topic))).toEqual([]);
 });
 it("pairs original authored replacement sentences with translations",()=>{
  const replaced=batch.filter(r=>r.patch.example);
  expect(replaced.length).toBeGreaterThan(10);
  for(const r of replaced){
   expect(items[r.row].example).toBe(r.patch.example);
   expect(items[r.row].example_translation).toBe(r.patch.example_translation);
   expect(r.patch.example_translation?.trim()).toBeTruthy();
  }
 });
});

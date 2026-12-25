import {describe,it,expect} from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH05.json";
import first from "../../../../docs/data/vocab-recovery/V02B_BATCH01.json";
import second from "../../../../docs/data/vocab-recovery/V02B_BATCH02.json";
import third from "../../../../docs/data/vocab-recovery/V02B_BATCH03.json";
import fourth from "../../../../docs/data/vocab-recovery/V02B_BATCH04.json";
import {CURATED_DECKS} from "@/data/curated-decks";
import {hasTemplateEnrichment,learningMetadata} from "../../vocab-content-quality";
describe("V02B batch 05 workplace vocabulary",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
 it("keeps distinct row identities and exact editorial fields",()=>{
  expect(batch).toHaveLength(55);
  expect(new Set([...first,...second,...third,...fourth,...batch].map(r=>r.row)).size).toBe(200);
  for(const r of batch){
   const item=items[r.row];
   expect(item,r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
   expect(hasTemplateEnrichment({synonyms:item.synonyms})).toBe(false);
   expect(learningMetadata({synonyms:item.synonyms,word_family:item.word_families,collocations:item.collocations,usage_note:item.usage_note})?.collocations).toEqual(item.collocations);
  }
 });
 it("preserves counts, clears the five selected topics and preserves distinct repeated headwords",()=>{
  expect(items).toHaveLength(615);
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  const flagged=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
  expect(flagged.length).toBeLessThanOrEqual(345);
  expect(flagged.filter(x=>["Apply and Interviewing","Office Procedures","Correspondence","Job Ads & Recruitment","Promotions, Pensions & Award"].includes(x.topic))).toEqual([]);
  expect(items[96].word).toBe("productive");
  expect(items[611].word).toBe("productive");
  expect(items[96].topic).not.toBe(items[611].topic);
 });
 it("keeps 55 paired examples, explicit reference status and known grammar cautions",()=>{
  expect(batch.filter(r=>r.evidence==="dictionary-search-result-retrieved")).toHaveLength(11);
  expect(batch.filter(r=>r.evidence==="editorial-review-reference-pending")).toHaveLength(44);
  for(const r of batch){
   expect(Boolean(r.source)).toBe(r.evidence==="dictionary-search-result-retrieved");
   expect(items[r.row].example).toBe(r.patch.example);
   expect(items[r.row].example_translation).toBe(r.patch.example_translation);
   expect(r.patch.example.trim()).toBeTruthy();
   expect(r.patch.example_translation.trim()).toBeTruthy();
  }
  expect(items[155].usage_note).toContain("follow-up");
  expect(items[178].usage_note).toContain("cụm giới từ");
  expect(items[606].usage_note).toContain("N/V-ing");
 });
});

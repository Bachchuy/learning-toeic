import {describe,it,expect} from "vitest";
import batch from "../../../../docs/data/vocab-recovery/V02B_BATCH08.json";
import first from "../../../../docs/data/vocab-recovery/V02B_BATCH01.json";
import second from "../../../../docs/data/vocab-recovery/V02B_BATCH02.json";
import third from "../../../../docs/data/vocab-recovery/V02B_BATCH03.json";
import fourth from "../../../../docs/data/vocab-recovery/V02B_BATCH04.json";
import fifth from "../../../../docs/data/vocab-recovery/V02B_BATCH05.json";
import sixth from "../../../../docs/data/vocab-recovery/V02B_BATCH06.json";
import seventh from "../../../../docs/data/vocab-recovery/V02B_BATCH07.json";
import {CURATED_DECKS} from "@/data/curated-decks";
import {hasTemplateEnrichment,learningMetadata} from "../../vocab-content-quality";

describe("V02B batch 08 technical vocabulary",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
 it("preserves exact sense identity and all authored content without ledger overlap",()=>{
  expect(batch).toHaveLength(52);
  expect(new Set([...first,...second,...third,...fourth,...fifth,...sixth,...seventh,...batch].map(r=>r.row)).size).toBe(377);
  for(const r of batch){
   const item=items[r.row];
   expect(item,r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
   expect(hasTemplateEnrichment({synonyms:item.synonyms})).toBe(false);
   expect(learningMetadata({synonyms:item.synonyms,word_family:item.word_families,collocations:item.collocations,usage_note:item.usage_note})?.collocations).toEqual(item.collocations);
  }
 });
 it("preserves source counts and clears known signatures in the five technical topics",()=>{
  expect(items).toHaveLength(615);
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  const flagged=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
  expect(flagged.length).toBeLessThanOrEqual(168);
  expect(flagged.filter(x=>["Computers and the Internet","Warranties","Product Development","Electronics","Inventory"].includes(x.topic))).toEqual([]);
 });
 it("keeps all example pairs and records reference coverage accurately",()=>{
  expect(batch.filter(r=>r.evidence==="dictionary-search-result-retrieved")).toHaveLength(16);
  expect(batch.filter(r=>r.evidence==="editorial-review-reference-pending")).toHaveLength(36);
  for(const r of batch){
   expect(Boolean(r.source)).toBe(r.evidence==="dictionary-search-result-retrieved");
   expect(items[r.row].example).toBe(r.patch.example);
   expect(items[r.row].example_translation).toBe(r.patch.example_translation);
   expect(r.patch.example.trim()).toBeTruthy();
   expect(r.patch.example_translation.trim()).toBeTruthy();
  }
  expect(items[213].usage_note).toContain("không phải thành công gấp đôi");
  expect(items[485].usage_note).toContain("replace A with B");
  expect(items[489].usage_note).toContain("không đếm được");
  expect(items[576].usage_note).toContain("B − A");
 });
});

import { describe, expect, it } from "vitest";
import batch12 from "../../../../docs/data/vocab-recovery/V02B_BATCH12.json";
import batch13 from "../../../../docs/data/vocab-recovery/V02B_BATCH13.json";
import batch14 from "../../../../docs/data/vocab-recovery/V02B_BATCH14.json";
import { CURATED_DECKS } from "@/data/curated-decks";
import { hasTemplateEnrichment } from "../../vocab-content-quality";

describe("V02B final known-template cleanup",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
 it("applies all 80 distinct final patches, including explicit POS corrections",()=>{
  expect(batch12).toHaveLength(6);
  expect(batch13).toHaveLength(72);
  expect(batch14).toHaveLength(2);
  expect(new Set([...batch12,...batch13,...batch14].map(r=>r.row)).size).toBe(80);
  for(const r of [...batch12,...batch13]){
   expect(items[r.row],r.word).toMatchObject({word:r.word,part_of_speech:r.pos,topic:r.topic,...r.patch});
  }
  for(const r of batch14){
   expect(items[r.row],r.word).toMatchObject({word:r.word,part_of_speech:r.corrected_pos,topic:r.topic,...r.patch});
  }
 });
 it("preserves source inventory and removes every known template signature",()=>{
  expect(items).toHaveLength(615);
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  expect(CURATED_DECKS.flatMap(d=>d.items).filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}))).toEqual([]);
  expect(items[116].part_of_speech).toBe("n.");
  expect(items[404].part_of_speech).toBe("v.");
 });
 it("keeps original examples traceable and corrects key translation and usage defects",()=>{
  expect(batch12.every(r=>Boolean(r.original_example_translation))).toBe(true);
  expect(items[448].example_translation).toContain("áp phụ phí");
  expect(items[225].example_translation).toContain("bất ngờ");
  expect(items[370].example).toContain("audience");
  expect(items[190].example).toContain("influenced");
  expect(items[189].example).toContain("no entertainment");
  expect(items[117].example_translation).toContain("bộ sưu tập thường trực");
 });
});

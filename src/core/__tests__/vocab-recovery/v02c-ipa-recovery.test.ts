import { describe, expect, it } from "vitest";
import ledger from "../../../../docs/data/vocab-recovery/V02C_IPA_LEDGER.json";
import { CURATED_DECKS } from "@/data/curated-decks";
import { resolvePhonetic } from "../../phonetic";

describe("V02C sentence IPA recovery",()=>{
 const items=CURATED_DECKS.find(d=>d.id==="it-vocab")!.items;
 it("fills precisely the 212 original missing phrase rows",()=>{
  expect(ledger.rows).toHaveLength(212);
  expect(new Set(ledger.rows.map(r=>r.row)).size).toBe(212);
  expect(items).toHaveLength(778);
  expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
  for(const r of ledger.rows){
   expect(items[r.row]).toMatchObject({word:r.word,topic:r.topic,part_of_speech:"phrase",phonetic:r.phonetic});
   expect(["","/","//"]).toContain(r.previous.trim());
   expect(r.status).toBe("generated-lexical-us-reference-not-audio-aligned");
   expect(r.phonetic).toBe("/"+r.tokens.map(t=>t.ipa).join(" ")+"/");
   expect(r.phonetic).toMatch(/^\/[a-zɐ-ʯˈˌːʊəɛɑɔæθðŋʃʒɹɚɝ ]+\/$/u);
   expect(resolvePhonetic(r.word,r.phonetic)).toBe(r.phonetic);
  }
  expect(CURATED_DECKS.flatMap(d=>d.items).filter(x=>["","/","//"].includes((x.phonetic||"").trim()))).toEqual([]);
 });
 it("records technical exceptions and handles contextual homographs",()=>{
  const tokens=(row:number)=>ledger.rows.find(r=>r.row===row)!.tokens;
  expect(tokens(464).find(t=>t.token==="estimate")?.ipa).toContain("eɪt");
  expect(tokens(507).find(t=>t.token==="estimate")?.ipa).not.toContain("eɪt");
  expect(tokens(770).find(t=>t.token==="lead")?.ipa).toBe("lid");
  expect(tokens(534).find(t=>t.token==="API")?.method).toBe("letter-name-composition");
  expect(tokens(551).find(t=>t.token==="Minh")?.method).toBe("english-name-approximation");
  expect(ledger.rows.filter(r=>r.tokens.some(t=>t.method!=="cmudict"))).toHaveLength(23);
 });
});

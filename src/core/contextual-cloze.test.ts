import {describe,it,expect} from "vitest";
import {makeCloze,eligibleCloze,clozeBatch,gradeCloze} from "./contextual-cloze";
import {CURATED_DECKS,type CuratedVocabItem} from "@/data/curated-decks";
const row:CuratedVocabItem={word:"hotel",part_of_speech:"n.",meaning:"Khách sạn",phonetic:"",explanation:"",example:"We booked a Hotel.",example_translation:"Chúng tôi đặt khách sạn.",topic:"Travel"};
describe("contextual cloze",()=>{
 it("projects only prompt and keeps actual source spelling for feedback",()=>{
  const item=makeCloze(row,0)!;
  expect(item.prompt).toEqual({id:0,before:"We booked a ",after:".",meaning:"Khách sạn",pos:"n."});
  expect(JSON.stringify(item.prompt)).not.toMatch(/hotel/i);
  expect(gradeCloze(item," HOTEL ").correct).toBe(true);
  expect(gradeCloze(item,"inn").correct).toBe(false);
  expect(gradeCloze(item,"").correct).toBe(false);
  expect(gradeCloze(item,"hotel").sentence).toBe(row.example);
 });
 it("rejects absent, repeated, substring leakage, blanks and English target in gloss",()=>{
  for(const example of ["We booked hotels.","Hotel and hotel.","Hotel hotelier.","We booked a __ hotel.","Hotel."])expect(makeCloze({...row,example},0)).toBeNull();
  expect(makeCloze({...row,meaning:"Khách sạn (hotel)"},0)).toBeNull();
  expect(makeCloze({...row,word:"get in touch",example:"Please get in touch today."},0)?.target).toBe("get in touch");
 });
 it("deduplicates within scope and paginates safe prompt-only records",()=>{
  const items=eligibleCloze([row,{...row,topic:"Other"},{...row,word:"contract",example:"Sign the contract."}],"Travel");
  expect(items).toHaveLength(2);
  const batch=clozeBatch(items,"5","999");expect(batch.page).toBe(1);
  expect(batch.prompts.every(p=>!("target" in p)&&!("translation" in p))).toBe(true);
 });
 it("audits current decks without creating new examples",()=>{
  const stats=CURATED_DECKS.map(d=>{
    const eligible=eligibleCloze(d.items);
    expect(eligible.every(x=>x.prompt.before+x.target+x.prompt.after===d.items[x.prompt.id].example.trim())).toBe(true);
    return {deck:d.id,total:d.items.length,eligible:eligible.length};
  });
  console.log("V05A structural coverage",JSON.stringify(stats));
  expect(stats[0].eligible).toBeGreaterThan(0);
 },60000);
});

import {describe,it,expect} from "vitest";
import {collocationCards,collocationBatch,matchesCollocation,collocationGroups,matchCollocationGroup} from "./collocation-lab";
import {CURATED_DECKS,type CuratedVocabItem} from "@/data/curated-decks";
const row:CuratedVocabItem={word:"contract",meaning:"Hợp đồng",part_of_speech:"n.",topic:"Contracts",phonetic:"",explanation:"",example:"Please sign a contract.",example_translation:"Vui lòng ký hợp đồng.",collocations:["sign a contract","contract terms","contract","contracts","sign a contract","contract contract"]};
describe("source collocation lab",()=>{
 it("retains keyword, hides a complete partner and only uses exact example",()=>{
  const [first,second]=collocationCards([row]);
  expect(first).toMatchObject({phrase:"sign a contract",before:"",target:"sign a",after:" contract",example:row.example,translation:row.example_translation});
  expect(second).toMatchObject({phrase:"contract terms",before:"contract ",target:"terms",after:""});
  expect(second.example).toBeUndefined();expect(second.translation).toBeUndefined();
  expect(matchesCollocation(first," SIGN A ")).toBe(true);expect(matchesCollocation(first,"make a")).toBe(false);expect(matchesCollocation(first,"")).toBe(false);
 });
 it("deduplicates, refuses unsafe patterns and suppresses known template metadata",()=>{
  expect(collocationCards([row,row])).toHaveLength(2);
  expect(collocationCards([ {...row,synonyms:["factor","element","aspect","component"]} ])).toEqual([]);
  expect(collocationCards([row],"Travel")).toEqual([]);
  expect(collocationCards([{...row,collocations:["contract (terms)","contract __","contracts signed","contract"]}])).toEqual([]);
  expect(collocationBatch(collocationCards([row]),"5","999").page).toBe(1);
 });
 it("groups ambiguous masks and accepts every taught alternative without splitting groups",()=>{
  const cards=collocationCards([{...row,collocations:["sign a contract","renew a contract","break a contract","contract terms"]}]);
  const groups=collocationGroups(cards);
  expect(groups).toHaveLength(2);expect(groups[0]).toHaveLength(3);
  expect(matchCollocationGroup(groups[0],"renew a")?.phrase).toBe("renew a contract");
  expect(matchCollocationGroup(groups[0],"break a")?.phrase).toBe("break a contract");
  expect(matchCollocationGroup(groups[0],"draft a")).toBeUndefined();
  expect(collocationBatch(cards,"5","1").cards).toHaveLength(4);
  const senses=collocationCards([{...row,word:"express",meaning:"Bày tỏ",collocations:["express concern"]},{...row,word:"express",meaning:"Hỏa tốc",collocations:["express delivery"]}]);
  expect(collocationGroups(senses)).toHaveLength(2);
  expect(matchCollocationGroup(collocationGroups(senses)[0],"delivery")).toBeUndefined();
 });
 it("audits all source phrases and exact example coverage",()=>{
  const stats=CURATED_DECKS.map(d=>{
   const cards=collocationCards(d.items);
   expect(cards.every(c=>c.before+c.target+c.after===c.phrase)).toBe(true);
   expect(cards.every(c=>{const [i,j]=c.id.split(":").map(Number);return d.items[i].collocations?.[j]?.trim()===c.phrase;})).toBe(true);
   return {id:d.id,phrases:cards.length,keywords:new Set(cards.map(c=>c.keyword)).size,examples:cards.filter(c=>c.example).length};
  });
  console.log("V05B coverage",JSON.stringify(stats));expect(stats[0].phrases).toBeGreaterThan(0);
 },60000);
});

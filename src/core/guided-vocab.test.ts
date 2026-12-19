import { describe,it,expect } from "vitest";
import { guidedTransition, initialGuidedState, selectGuidedWords, guidedBatch, guidedOrder, guidedWordIndex, guidedNeedsRetry, normalizeRecall, guidedSize, type GuidedWord, type GuidedState } from "./guided-vocab";
const words:GuidedWord[]=[{id:"1",word:"apply",meaning:"ứng tuyển",topic:"Jobs"},{id:"2",word:"contract",meaning:"hợp đồng",topic:"Jobs"}];
function reachRecall(list:GuidedWord[]=words):GuidedState{
 let s=initialGuidedState;
 for(let i=0;i<list.length;i++)s=guidedTransition(s,{type:"advance"},list);
 for(let i=0;i<list.length;i++){const index=guidedWordIndex(s,list);s=guidedTransition(s,{type:"reveal"},list);s=guidedTransition(s,{type:"meaning",known:index===0},list);}
 return s;
}
describe("guided vocabulary",()=>{
 it("validates size and filters topics without repeating headwords",()=>{
  expect(guidedSize("20")).toBe(20);expect(guidedSize("100")).toBe(10);
  expect(selectGuidedWords([...words,{...words[0],id:"3"}],"Jobs",5)).toEqual(words);
  expect(selectGuidedWords(words,"Unknown",5)).toEqual([]);
 });
 it("paginates after filtering and deduplication with safe bounds",()=>{
  const list=Array.from({length:12},(_,i)=>({id:String(i),word:"term "+i,meaning:"meaning "+i,topic:"Jobs"}));
  list.splice(2,0,{...list[0],id:"duplicate"});
  const batches=["1","2","3"].map(page=>guidedBatch(list,"Jobs",5,page));
  expect(batches.map(b=>b.words.length)).toEqual([5,5,2]);
  expect(new Set(batches.flatMap(b=>b.words.map(w=>w.id))).size).toBe(12);
  expect(guidedBatch(list,"Jobs",5,"999").page).toBe(3);
  for(const q of ["-1","1e9","0",["2"],undefined])expect(guidedBatch(list,"Jobs",5,q).page).toBe(1);
  expect(guidedBatch(list,"Empty",5,"8")).toMatchObject({page:1,pages:1,total:0,words:[]});
 });
 it("permutes both tests reproducibly and scores by source index",()=>{
  const list=Array.from({length:10},(_,i)=>({id:String(i),word:"word "+i,meaning:"meaning",topic:"Jobs"}));
  const learn=guidedOrder(initialGuidedState,list);
  const meaning=guidedOrder({...initialGuidedState,phase:"meaning"},list);
  const recall=guidedOrder({...initialGuidedState,phase:"recall"},list);
  for(const order of [meaning,recall]){expect([...order].sort((a,b)=>a-b)).toEqual(learn);expect(order).not.toEqual(learn);}
  expect(recall).not.toEqual(meaning);
  expect(guidedOrder({...initialGuidedState,phase:"recall"},list)).toEqual(recall);
 });
 it("requires teaching and reveal before self-check; retries only missed words without changing first attempt",()=>{
  let s=initialGuidedState;
  expect(guidedTransition(s,{type:"recall",answer:"apply"},words)).toBe(s);
  s=guidedTransition(s,{type:"advance"},words);s=guidedTransition(s,{type:"advance"},words);
  expect(s.phase).toBe("meaning");expect(guidedTransition(s,{type:"meaning",known:true},words)).toBe(s);
  s=reachRecall();expect(s.meaningKnown).toEqual([true,false]);
  for(let i=0;i<2;i++){
   const index=guidedWordIndex(s,words);
   expect(guidedTransition(s,{type:"advance"},words)).toBe(s);
   s=guidedTransition(s,index===0?{type:"recall",answer:" APPLY "}:{type:"skip"},words);
   expect(guidedTransition(s,{type:"recall",answer:"wrong"},words)).toBe(s);
   s=guidedTransition(s,{type:"advance"},words);
  }
  expect(s.phase).toBe("summary");expect(s.recallCorrect).toEqual([true,false]);expect(guidedNeedsRetry(s)).toEqual([1]);
  s=guidedTransition(s,{type:"retry"},words);expect(s.phase).toBe("retry");expect(guidedWordIndex(s,words)).toBe(1);
  s=guidedTransition(s,{type:"recall",answer:"contract"},words);s=guidedTransition(s,{type:"advance"},words);
  expect(s.phase).toBe("summary");expect(s.recallCorrect).toEqual([true,false]);expect(s.retryCorrect).toEqual([null,true]);expect(guidedNeedsRetry(s)).toEqual([]);
  expect(guidedTransition(s,{type:"retry"},words)).toBe(s);
 });
 it("caps retries at one round even on repeated failure; rejects punctuation-only answers",()=>{
  const one=[words[0]];let s=reachRecall(one);
  expect(guidedTransition(s,{type:"recall",answer:"..."},one)).toBe(s);
  s=guidedTransition(s,{type:"skip"},one);s=guidedTransition(s,{type:"advance"},one);s=guidedTransition(s,{type:"retry"},one);
  s=guidedTransition(s,{type:"skip"},one);s=guidedTransition(s,{type:"advance"},one);
  expect(guidedNeedsRetry(s)).toEqual([0]);expect(guidedTransition(s,{type:"retry"},one)).toBe(s);
 });
 it("normalizes punctuation and contractions without fuzzy credit",()=>{
  expect(normalizeRecall("  Let’s   go! ")).toBe("let's go");
  expect(normalizeRecall("applies")).not.toBe(normalizeRecall("apply"));
 });
});

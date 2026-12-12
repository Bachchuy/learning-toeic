import {describe,it,expect} from "vitest";
import {advanceReview,nextVariant,parseReviewRecord,REVIEW_TOPICS,REVIEW_VARIANTS,compareReviewPriority,type ReviewKey} from "@/features/learn/lib/adaptive-review";
import {applyReviewResult,parseLearnProgressStore,resetTopicProgressInStore,applyExerciseResultToStore} from "@/features/learn/lib/learn-progress-storage";
import {DISCOVERY_TRANSFER} from "@/features/learn/lib/discovery-transfer";
import {DISCOVERY_REVIEW_ITEMS} from "@/features/learn/lib/discovery-review-items";
import {getReviewItem,REVIEW_HINTS} from "@/features/learn/lib/review-bank";
const day=86400000,now=1800000000000;
describe("adaptive review",()=>{
 it("schedules independent retrieval at 1, 3, 7, 14, 30 days without early advancement",()=>{
  let record=advanceReview(undefined,"independent",now,0,null);
  expect(record.dueAt).toBe(now+day);
  const early=advanceReview(record,"independent",now+1000,0,null);
  expect(early.level).toBe(1);expect(early.dueAt).toBe(record.dueAt);
  for(const interval of [3,7,14,30,30]){const due=record.dueAt;record=advanceReview(record,"independent",due,nextVariant(record),null);expect(record.dueAt).toBe(due+interval*day);}
 });
 it("distinguishes wrong, assisted and independent answers",()=>{
  const wrong=advanceReview(undefined,"wrong",now,0,2);
  expect(wrong).toMatchObject({level:0,dueAt:now,lastWrong:2});
  expect(nextVariant(wrong)).toBe(1);
  const assisted=advanceReview(wrong,"assisted",now+1000,0,2);
  expect(assisted).toMatchObject({level:1,dueAt:now+1000+day,lastWrong:2});
  expect(advanceReview(assisted,"wrong",now+2000,1,1).level).toBe(0);
 });
 it("preserves existing progress, roundtrips review, isolates topics and resets only target",()=>{
  const initial=parseLearnProgressStore('{"subject_verb":{"solved":{"ex1":{"isCorrect":true,"selectedIndex":1}},"recallMode":true}}');
  expect(initial.subject_verb.review).toBeUndefined();
  let store=applyReviewResult(initial,"subject","wrong",now,0,0);
  store=applyReviewResult(store,"modal","independent",now,1,null);
  store=applyExerciseResultToStore(store,"subject_verb","ex2",{isCorrect:false,selectedIndex:0});
  expect(parseLearnProgressStore(JSON.stringify(store))).toEqual(store);
  expect(store.subject_verb.solved.ex1.isCorrect).toBe(true);
  expect(store.subject_verb.recallMode).toBe(true);
  const reset=resetTopicProgressInStore(store,"subject_verb");
  expect(reset.subject_verb.review).toBeUndefined();expect(reset.modals.review?.modal).toBeDefined();
 });
 it("preserves all four stable variants and old V1 records",()=>{
  for(const variant of REVIEW_VARIANTS){
   const record=advanceReview(undefined,"independent",now,variant,null);
   expect(parseReviewRecord(JSON.parse(JSON.stringify(record)))).toEqual(record);
  }
  const v1=advanceReview(undefined,"wrong",now,1,2);
  expect(parseReviewRecord(v1)).toEqual(v1);
  const stored=applyReviewResult({},"gerund","wrong",now,3,0);
  expect(parseLearnProgressStore(JSON.stringify(stored))).toEqual(stored);
 });
 it("does not advance the same question after an error or even when due",()=>{
  const missed=advanceReview(undefined,"wrong",now,0,0);
  const retry=advanceReview(missed,"independent",now+1,0,null);
  expect(retry).toMatchObject({level:1,lastWrong:0,dueAt:now+1+day});
  const learned=advanceReview(undefined,"independent",now,0,null);
  const repeated=advanceReview(learned,"independent",learned.dueAt,0,null);
  expect(repeated.level).toBe(learned.level);
  expect(repeated.dueAt).toBe(learned.dueAt);
 });
 it("selects a different item, matches known contrast groups, and prioritizes outstanding errors",()=>{
  const base=advanceReview(undefined,"wrong",now,2,0);
  expect(nextVariant(base,"gerund")).toBe(3);
  expect(nextVariant({...base,lastVariant:3},"gerund")).toBe(2);
  const success=advanceReview(undefined,"independent",now,0,null);
  expect(nextVariant({...success,level:2},"subject")).toBe(2);
  expect(nextVariant({...success,level:3,lastVariant:2},"subject")).toBe(3);
  for(const key of Object.keys(REVIEW_TOPICS) as ReviewKey[])for(const lastVariant of REVIEW_VARIANTS)for(let level=0;level<=5;level++){
   expect(nextVariant({...success,level,lastVariant},key)).not.toBe(lastVariant);
  }
  expect(compareReviewPriority(base,success)).toBeLessThan(0);
 });
 it("has 80 distinct authored prompts and explanations across all skills",()=>{
  const stems=new Set<string>();
  for(const key of Object.keys(REVIEW_TOPICS) as ReviewKey[]){
   expect(REVIEW_HINTS[key]).toBeTruthy();
   for(const variant of REVIEW_VARIANTS){
    const q=getReviewItem(key,variant);
    expect(q.stem.split("___")).toHaveLength(2);
    expect(stems.has(q.stem)).toBe(false);stems.add(q.stem);
    expect(q.choices).toHaveLength(4);expect(new Set(q.choices).size).toBe(4);
    expect(q.correct).toBeGreaterThanOrEqual(0);expect(q.correct).toBeLessThan(4);
    expect(q.reasons).toHaveLength(4);expect(q.reasons.every(Boolean)).toBe(true);
   }
  }
  expect(stems.size).toBe(80);
 });
 it("rejects invalid or mismatched review records",()=>{
  expect(parseReviewRecord({level:99})).toBeUndefined();
  const valid=advanceReview(undefined,"wrong",now,0,0);
  const store=parseLearnProgressStore(JSON.stringify({modals:{solved:{},review:{subject:valid,modal:{...valid,lastVariant:5}}}}));
  expect(store.modals.review).toBeUndefined();
 });
 it("has a distinct authored alternative for every skill with four explained options",()=>{
  expect(Object.keys(REVIEW_TOPICS)).toHaveLength(20);
  expect(new Set(Object.values(REVIEW_TOPICS)).size).toBe(16);
  expect(Object.keys(DISCOVERY_REVIEW_ITEMS).sort()).toEqual(Object.keys(DISCOVERY_TRANSFER).sort());
  for(const [key,q] of Object.entries(DISCOVERY_REVIEW_ITEMS)){
   expect(q.stem).not.toBe(DISCOVERY_TRANSFER[key].stem);expect(q.stem.split("___")).toHaveLength(2);
   expect(new Set(q.choices).size).toBe(4);expect(q.correct).toBeGreaterThanOrEqual(0);expect(q.correct).toBeLessThan(4);expect(q.reasons).toHaveLength(4);expect(q.reasons.every(Boolean)).toBe(true);
  }
 });
});

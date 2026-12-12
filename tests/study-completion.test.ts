import {describe,it,expect} from "vitest";
import {buildLessonMicroModules,getGrammarLessonByCode} from "@/core/grammarLessons";
import {applyExerciseResultToStore,clearExerciseResultFromStore,confirmModuleInStore,parseLearnProgressStore,resetTopicProgressInStore,type LearnProgressStore} from "@/features/learn/lib/learn-progress-storage";
import {getStudyTopicStats,moduleKey} from "@/features/learn/lib/study-completion";
const tag="word_form",mods=buildLessonMicroModules(getGrammarLessonByCode(tag)!);
describe("study completion",()=>{
 it("does not count navigation, old solved-only data, or skipped exercises as completion",()=>{
  let store:LearnProgressStore={};const mod=mods[0];
  store=confirmModuleInStore(store,tag,moduleKey(mod));
  expect(getStudyTopicStats(mods,store[tag]).completed).toBe(0);
  for(const e of mod.exercises)store=applyExerciseResultToStore(store,tag,e.id,{selectedIndex:0,isCorrect:false});
  expect(getStudyTopicStats(mods,{solved:store[tag].solved,recallMode:false}).completed).toBe(0);
  expect(getStudyTopicStats(mods,store[tag]).completed).toBe(1);
  expect(getStudyTopicStats(mods,store[tag]).correct).toBe(0);
 });
 it("requires every module and ignores stale question IDs",()=>{
  let store:LearnProgressStore={};
  for(const mod of mods){for(const e of mod.exercises)store=applyExerciseResultToStore(store,tag,e.id,{selectedIndex:0,isCorrect:true});store=confirmModuleInStore(store,tag,moduleKey(mod));}
  store=applyExerciseResultToStore(store,tag,"removed-question",{selectedIndex:0,isCorrect:true});
  const restored=parseLearnProgressStore(JSON.stringify(store));expect(restored).toEqual(store);
  const stats=getStudyTopicStats(mods,restored[tag]);expect(stats.isComplete).toBe(true);expect(stats.attempted).toBe(stats.total);expect(stats.firstIncomplete).toBe(-1);
  const retry=clearExerciseResultFromStore(restored,tag,mods[0].exercises[0].id);
  expect(getStudyTopicStats(mods,retry[tag]).isComplete).toBe(false);expect(getStudyTopicStats(mods,retry[tag]).firstIncomplete).toBe(0);
  expect(getStudyTopicStats(mods,resetTopicProgressInStore(restored,tag)[tag]).completed).toBe(0);
 });
 it("sanitizes persisted confirmation flags",()=>{
  const store=parseLearnProgressStore('{"word_form":{"confirmedModules":{"part-0":true,"part-1":false,"bad":true}}}');
  expect(store.word_form.confirmedModules).toEqual({"part-0":true});
 });
});

import {describe,it,expect} from "vitest";
import {getGrammarLessonByCode,getGrammarLessonSummaries,buildLessonMicroModules} from "@/core/grammarLessons";
import {getLessonPracticeExercises,isFillBlankExercise} from "@/core/lessonExercises";
import {buildStudyScreens} from "@/features/learn/lib/lesson-flow";
import {getExercisePrerequisite} from "@/features/learn/lib/exercise-prerequisites";
describe("Practice prerequisites",()=>{
 it("keeps recognition before independent word formation and preserves old question IDs",()=>{
  const lesson=getGrammarLessonByCode("word_form")!,modules=buildLessonMicroModules(lesson);
  expect(modules).toHaveLength(5);
  for(const mod of modules.slice(0,-1)){expect(mod.exercises.length).toBeGreaterThanOrEqual(3);expect(mod.exercises.some(isFillBlankExercise)).toBe(false);}
  const last=modules.at(-1)!;const screens=buildStudyScreens(lesson,last,true);
  const bridge=screens.findIndex(s=>s.id==="word-formation-bridge");
  expect(bridge).toBeGreaterThanOrEqual(0);
  const fill=screens.filter(s=>s.kind==="exercise"&&isFillBlankExercise(s.exercise));
  expect(fill).toHaveLength(6);
  for(const s of fill)expect(screens.indexOf(s)).toBeGreaterThan(bridge);
  expect(last.exercises.filter(isFillBlankExercise).map(e=>e.id).sort()).toEqual(["wf-ex-x1","wf-ex-x2","wf-ex-x3","wf-ex-x5","wf-ex-x7","wf-ex-x9"]);
 });
 it("assigns every exercise exactly once across all 16 topics",()=>{
  for(const {tagCode} of getGrammarLessonSummaries()){
   const lesson=getGrammarLessonByCode(tagCode)!,modules=buildLessonMicroModules(lesson);
   const assigned=modules.flatMap(m=>m.exercises);
   const expected=[...getLessonPracticeExercises(tagCode).map(x=>x.id),tagCode+"-worked-example"];
   expect(assigned.map(e=>e.id).sort(),tagCode).toEqual(expected.sort());
   expect(new Set(assigned.map(e=>e.id)).size,tagCode).toBe(assigned.length);
   for(const mod of modules){
    const screens=buildStudyScreens(lesson,mod,mod===modules.at(-1));
    const bridge=getExercisePrerequisite(tagCode,mod);
    if(bridge){const idx=screens.findIndex(s=>s.id==="practice-prerequisite");expect(idx).toBeGreaterThanOrEqual(0);expect(idx).toBeLessThan(screens.findIndex(s=>s.kind==="exercise"));}
   }
  }
 });
});

import {describe,it,expect} from "vitest";
import {getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {PRESENT_SIMPLE,PRESENT_SIMPLE_FORMS,presentSimpleSpans,presentSimpleInitialForm} from "@/core/presentSimpleTeaching";
import {splitSemanticText} from "@/core/lessonSemanticRoles";
import {buildStudyScreens,parseStudyStep} from "@/features/learn/lib/lesson-flow";
import {getTutorPrompt,getTutorSolution} from "@/features/learn/lib/lesson-tutor";
describe("T1 present simple",()=>{
 it("covers both verb systems and all three forms with authored valid annotations",()=>{
  for(const kind of ["verb","be"] as const)for(const form of PRESENT_SIMPLE_FORMS){
   const data=PRESENT_SIMPLE[kind][form];expect(data.examples).toHaveLength(kind==="be"?3:2);
   for(const ex of data.examples){const spans=presentSimpleSpans(ex);expect(spans.every(s=>s.start>=0)).toBe(true);expect(splitSemanticText(ex.en,spans).flatMap(s=>s.span?[s.span]:[])).toEqual(spans);expect(ex.vi).toBeTruthy();}
  }
 });
 it("preserves old deep links and teaches before asking independent questions",()=>{
  const lesson=getGrammarLessonByCode("tenses")!,modules=buildLessonMicroModules(lesson),screens=buildStudyScreens(lesson,modules[0],false);
  expect(screens[0].id).toBe("present_simple-form");
  for(const form of ["negative","question"] as const){expect(parseStudyStep("?step=present_simple-"+form,screens)).toBe(0);expect(presentSimpleInitialForm("present_simple-"+form)).toBe(form);}
  const tutors=screens.filter(s=>s.kind==="tutor"&&(s.id==="tutor-0"||s.id.startsWith("tutor-present-simple-")));
  expect(tutors).toHaveLength(3);
  for(const t of tutors){if(t.kind!=="tutor")throw Error("Expected tutor");expect(screens.indexOf(t)).toBeGreaterThan(screens.findIndex(s=>s.id==="present_simple-notes"));expect(screens.indexOf(t)).toBeLessThan(screens.findIndex(s=>s.id==="present_continuous-form"));expect(getTutorPrompt(t.question).spans).toEqual([]);expect(getTutorSolution(t.question).sentence).not.toMatch(/___/);}
  expect(modules.reduce((n,m)=>n+m.exercises.length,0)).toBe(17);
 });
});

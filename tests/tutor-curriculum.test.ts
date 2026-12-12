import {describe,it,expect} from "vitest";
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {getLessonTutorSteps,getModuleTutorEntries,getTutorRuleAnchor,TUTOR_PREREQUISITES,getTutorSolution,getTutorPrompt,WORD_FORM_G1_G2,WORD_FORM_G3_G4,WORD_FORM_MIXED,PRESENT_SIMPLE_TUTORS,TENSE_MATRIX_TUTORS,TENSE_TRANSFER} from "@/features/learn/lib/lesson-tutor";
import {buildStudyScreens} from "@/features/learn/lib/lesson-flow";
describe("Tutor curriculum alignment",()=>{
 it("completes concrete answers and preserves precise semantic roles",()=>{
  const l=getGrammarLessonByCode("word_form")!;const modules=buildLessonMicroModules(l);
  const expected=[["The firm approved a new budget.",["a","new","budget"],["determiner","adjective","noun"]],["The project was a remarkable success.",["a","remarkable","success"],["determiner","adjective","noun"]],["The team completed the task successfully.",["completed","successfully"],["verb","adverb"]]] as const;
  for(let i=0;i<3;i++){const q=getModuleTutorEntries(l.tagCode,modules[i])[0].question;const s=getTutorSolution(q);expect(s.sentence).toBe(expected[i][0]);expect(s.spans.map(x=>x.text)).toEqual([...expected[i][1]]);expect(s.spans.map(x=>x.role)).toEqual([...expected[i][2]]);for(const span of s.spans)expect(s.sentence.slice(span.start,span.start+span.text.length)).toBe(span.text);if(i===1)expect(s.spans[0].start).toBe(s.sentence.indexOf(" a ")+1);}
  for(const {tagCode} of getGrammarLessonSummaries())for(const q of getLessonTutorSteps(tagCode))expect(getTutorSolution(q).sentence).not.toMatch(/_{3,}/);
 });
 it("places every authored tutor exactly once, after its prerequisite lesson material",()=>{
  for(const {tagCode} of getGrammarLessonSummaries()){
   const lesson=getGrammarLessonByCode(tagCode)!;const modules=buildLessonMicroModules(lesson);
   const all=modules.flatMap((m,i)=>{
    const screens=buildStudyScreens(lesson,m,i===modules.length-1);
    const entries=getModuleTutorEntries(tagCode,m);
    const first=screens.findIndex(s=>s.kind==="tutor");
    if(first>=0){expect(screens.slice(0,first).some(s=>s.kind==="content")).toBe(true);if(tagCode!=="tenses")for(const e of entries){const anchor=getTutorRuleAnchor(tagCode,m,e.id);if(anchor){const at=screens.findIndex(s=>s.id===anchor),tutor=screens.findIndex(s=>s.id===e.id);expect(at).toBeGreaterThanOrEqual(0);expect(tutor).toBeGreaterThan(at);expect(screens.slice(at+1,tutor).every(s=>s.kind==="tutor")).toBe(true);}}}
    expect(screens.filter(s=>s.kind==="lab"||s.kind==="overview").length).toBe(i===modules.length-1?2:0);
    for(const e of entries){if(e.id==="tutor-noun")continue;const transfer=TENSE_TRANSFER.find(t=>t.id===e.id);if(transfer){
      const prerequisite=screens.findIndex(s=>s.id===transfer.after);
      expect(prerequisite).toBeGreaterThanOrEqual(0);
      expect(prerequisite).toBeLessThan(screens.findIndex(s=>s.id===e.id));
      expect(getTutorPrompt(e.question).spans).toEqual([]);
      expect(getTutorSolution(e.question).spans.length).toBe(e.question.solutionRoles?.length);
      continue;
    }const tenseTutor=TENSE_MATRIX_TUTORS.find(t=>t.id===e.id);if(tenseTutor){expect(screens.findIndex(s=>s.id===tenseTutor.tense+"-notes")).toBeGreaterThanOrEqual(0);expect(screens.findIndex(s=>s.id===tenseTutor.tense+"-notes")).toBeLessThan(screens.findIndex(s=>s.id===e.id));continue;}if(PRESENT_SIMPLE_TUTORS.some(x=>x.id===e.id)){expect(m.tensesGroup).toBe("present");expect(screens.findIndex(s=>s.id==="present_simple-notes")).toBeLessThan(screens.findIndex(s=>s.id===e.id));continue;}const extra=WORD_FORM_G1_G2.find(x=>x.id===e.id);if(extra){expect(m.section!.rules.some(r=>r.title===extra.rule)).toBe(true);continue;}const late=WORD_FORM_G3_G4.find(x=>x.id===e.id);if(late){if("rule" in late)expect(m.section!.rules.some(r=>r.title===late.rule)).toBe(true);else expect(m.kind).toBe("summary_practice");continue;}if(WORD_FORM_MIXED.some(x=>x.id===e.id)){expect(tagCode).toBe("word_form");expect(m.kind).toBe("summary_practice");continue;}const target=TUTOR_PREREQUISITES[tagCode][Number(e.id.slice(6))];if("rule" in target)expect(m.section!.rules.some(r=>r.title.startsWith(target.rule))).toBe(true);else if("group" in target)expect(m.tensesGroup).toBe(target.group);else expect(m.kind).toBe("summary_practice");}
    return entries;
   });
   expect(all.filter(e=>/^tutor-[01]$/.test(e.id)).map(e=>e.id).sort()).toEqual(["tutor-0","tutor-1"]);
   expect(all.filter(e=>/^tutor-[01]$/.test(e.id)).map(e=>e.question.sentence).sort()).toEqual(getLessonTutorSteps(tagCode).map(q=>q.sentence).sort());
  }
 });
 it("covers all six adjective and adverb rules with separate examples and non-leaking prompts",()=>{
  const lesson=getGrammarLessonByCode("word_form")!, modules=buildLessonMicroModules(lesson);
  const expected=[
    ["tutor-adj-link","The hallway remains quiet.",["remains quiet"],["hallway","remains","quiet"]],
    ["tutor-adj-object","The new policy keeps customer records secure.",[],["keeps","customer records","secure"]],
    ["tutor-adv-aux","The technician has carefully inspected the device.",["has carefully inspected"],["has","carefully","inspected"]],
    ["tutor-adv-degree","The updated guide is exceptionally useful.",[],["exceptionally","useful"]]
  ] as const;
  const all=modules.flatMap(m=>getModuleTutorEntries(lesson.tagCode,m));
  for(const [id,sentence,prompt,solution] of expected){
   const entries=all.filter(e=>e.id===id);expect(entries).toHaveLength(1);
   const q=entries[0].question;
   expect(getTutorPrompt(q).spans.map(s=>s.text)).toEqual([...prompt]);
   expect(getTutorSolution(q).sentence).toBe(sentence);
   expect(getTutorSolution(q).spans.map(s=>s.text)).toEqual([...solution]);
   expect(q.choices).toHaveLength(3);
   expect(new Set(q.choices.map(c=>c.feedback)).size).toBe(3);
   expect(modules.flatMap(m=>m.section?.rules.flatMap(r=>r.examples.map(e=>e.en))??[])).not.toContain(sentence);
  }
  for(const m of modules.slice(1,3)){
   expect(getModuleTutorEntries(lesson.tagCode,m)).toHaveLength(3);
   const screens=buildStudyScreens(lesson,m,false);
   for(const e of WORD_FORM_G1_G2.filter(e=>m.section?.rules.some(r=>r.title===e.rule))){
    expect(screens.findIndex(s=>s.kind==="content"&&s.title===e.rule)).toBeLessThan(screens.findIndex(s=>s.id===e.id));
   }
  }
 });
 it("covers G3/G4 with exact prerequisites, distinct prompts and complete answer roles",()=>{
  const l=getGrammarLessonByCode("word_form")!,m=buildLessonMicroModules(l);
  for(const part of [3,4]){
   const screens=buildStudyScreens(l,m[part],part===4);
   const entries=getModuleTutorEntries(l.tagCode,m[part]).filter(e=>!WORD_FORM_MIXED.some(x=>x.id===e.id));expect(entries).toHaveLength(3);
   for(const e of entries){
    const spec=WORD_FORM_G3_G4.find(s=>s.id===e.id)!;
    const prereq="rule" in spec?screens.findIndex(s=>s.title===spec.rule):screens.findIndex(s=>s.id==="trap-"+spec.trap);
    expect(prereq).toBeGreaterThanOrEqual(0);expect(prereq).toBeLessThan(screens.findIndex(s=>s.id===e.id));
    const q=e.question,sol=getTutorSolution(q),prompt=getTutorPrompt(q);
    expect(sol.sentence).not.toMatch(/_{3,}/);expect(sol.spans.map(s=>s.text)).toEqual(q.solutionRoles!.map(s=>s.text));
    expect(prompt.spans.map(s=>s.text)).toEqual((q.promptRoles??[]).map(s=>s.text));
    expect(new Set(q.choices.map(c=>c.feedback)).size).toBe(3);
    expect(l.detailedSections!.flatMap(s=>s.rules.flatMap(r=>r.examples.map(e=>e.en)))).not.toContain(sol.sentence);
   }
  }
 });
 it("checks all four word classes with the same four candidates in the final recap",()=>{
  const l=getGrammarLessonByCode("word_form")!,modules=buildLessonMicroModules(l);
  const entries=modules.flatMap(m=>getModuleTutorEntries(l.tagCode,m));
  expect(modules.slice(0,4).flatMap(m=>getModuleTutorEntries(l.tagCode,m)).some(e=>e.id.startsWith("tutor-mixed-"))).toBe(false);
  const mixed=entries.filter(e=>e.id.startsWith("tutor-mixed-"));
  expect(mixed).toHaveLength(4);
  expect(mixed.map(e=>e.question.correct)).toEqual([1,0,2,3]);
  for(const e of mixed){const q=e.question;expect(q.choices.map(c=>c.label)).toEqual(["succeed","success","successful","successfully"]);expect(getTutorPrompt(q).spans).toEqual([]);expect(getTutorSolution(q).spans.map(s=>s.text)).toEqual(q.solutionRoles!.map(s=>s.text));expect(getTutorSolution(q).sentence).not.toMatch(/_{3,}/);}
  expect(modules.reduce((sum,m)=>sum+m.exercises.length,0)).toBe(20);
 });
 it("places since-clause and used-to practice after explicit sequence theory",()=>{
  const l=getGrammarLessonByCode("tenses")!;const m=buildLessonMicroModules(l);
  expect(m[3].kind).toBe("tenses_sequence");
  expect(m[3].exercises.map(e=>e.id)).toEqual(expect.arrayContaining(["tenses-ex-2","tenses-ex-5"]));
  expect(m[1].exercises.map(e=>e.id)).not.toContain("tenses-ex-2");
  expect(m[1].exercises.map(e=>e.id)).not.toContain("tenses-ex-5");
 });
 it("does not ask adjective or adverb questions in the noun module",()=>{
  const l=getGrammarLessonByCode("word_form")!;const m=buildLessonMicroModules(l);
  expect(getModuleTutorEntries(l.tagCode,m[0]).map(e=>e.id)).toEqual(["tutor-noun"]);
  expect(getTutorPrompt(getModuleTutorEntries(l.tagCode,m[0])[0].question).spans.map(s=>[s.text,s.role])).toEqual([["a new budget","noun"]]);
  for(const {tagCode} of getGrammarLessonSummaries())for(const q of getLessonTutorSteps(tagCode))expect(getTutorPrompt(q).spans).toEqual([]);
  expect(getModuleTutorEntries(l.tagCode,m[1]).map(e=>e.id)).toEqual(["tutor-0","tutor-adj-link","tutor-adj-object"]);
  expect(getModuleTutorEntries(l.tagCode,m[2]).map(e=>e.id)).toEqual(["tutor-1","tutor-adv-aux","tutor-adv-degree"]);
 });
});

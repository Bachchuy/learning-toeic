import {tenseHint} from "@/features/learn/components/tense-answer";
import {describe,it,expect} from "vitest";
import {getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {FORM_KEYS,TENSE_MATRIX,MATRIX_OVERVIEW,isMatrixTense,GOING_TO_DEMOS,beMatrix,presentVerbMatrix,TENSE_VARIANTS,PAST_BE_VARIANTS,getVariantRows,getVariantExample,TENSE_MEANING} from "@/core/tenseMatrix";
import {buildStudyScreens,parseStudyStep} from "@/features/learn/lib/lesson-flow";
import {getTenseDemo} from "@/features/learn/lib/playground";
describe("Tense matrices",()=>{
 it("builds each authored agreement variant with aligned spans and subject-specific formulas",()=>{
  expect(Object.keys(TENSE_MEANING)).toHaveLength(13);
  for(const [id,variants] of Object.entries(TENSE_VARIANTS)){if(!isMatrixTense(id))throw Error(id);
   for(const v of variants)for(const f of FORM_KEYS){const x=getVariantExample(id,v,f);const rows=getVariantRows(id,v);expect(rows[f].some(t=>t.text.toLowerCase()===v.first)).toBe(true);expect(x.spans.length).toBeGreaterThan(1);for(const s of x.spans)expect(x.en.slice(s.start,s.start+s.text.length)).toBe(s.text);}
  }
  for(const v of PAST_BE_VARIANTS)for(const f of FORM_KEYS){const x=getVariantExample("past_simple",v,f,true);expect(x.en.toLowerCase()).toContain(v.first);expect(x.spans.find(s=>s.role==="linkingVerb")?.text.toLowerCase()).toBe(v.first);expect(x.spans.find(s=>s.role==="subject")?.text.toLowerCase()).toBe(v.subject.toLowerCase());}
 });
 it("covers 12 conventional patterns and the extra going-to construction",()=>{
  const lesson=getGrammarLessonByCode("tenses")!;
  expect(new Set(MATRIX_OVERVIEW.flatMap(r=>[...r.ids])).size).toBe(12);
  expect(Object.keys(TENSE_MATRIX)).toHaveLength(13);
  for(const t of lesson.tensesDetail!.tenses){
   expect(isMatrixTense(t.id)).toBe(true);if(!isMatrixTense(t.id))throw Error(t.id);
   const rows=TENSE_MATRIX[t.id];
   for(const f of FORM_KEYS){expect(rows[f].filter(t=>t.role==="subject")).toHaveLength(1);expect(t.id==="near_future"?GOING_TO_DEMOS[f]:getTenseDemo(t.id,f)).toBeTruthy();}
   expect(rows.negative.some(t=>t.text==="not")).toBe(true);expect(rows.question.at(-1)?.text).toBe("?");
  }
  expect(beMatrix(true).negative.map(t=>t.text)).toEqual(["S","was/were","not","…"]);
  expect(presentVerbMatrix(1).question.map(t=>t.text)).toEqual(["Does","S","V","?"]);
 });
 it("keeps every legacy form link and all scored exercise IDs, with a single form screen per tense",()=>{
  const l=getGrammarLessonByCode("tenses")!,m=buildLessonMicroModules(l);
  for(const t of l.tensesDetail!.tenses){
   const mod=m.find(x=>x.tensesGroup===t.group)!;const screens=buildStudyScreens(l,mod,false);
   const index=screens.findIndex(s=>s.id===t.id+"-form");expect(index).toBeGreaterThanOrEqual(0);
   for(const f of ["negative","question"])expect(parseStudyStep("?step="+t.id+"-"+f,screens)).toBe(index);
   expect(screens.filter(s=>[t.id+"-form",t.id+"-negative",t.id+"-question"].includes(s.id))).toHaveLength(1);
  }
  expect(m.reduce((n,v)=>n+v.exercises.length,0)).toBe(17);
 });
 it("preserves the module and saved answer key of each of the 17 practice items",()=>{
  const modules=buildLessonMicroModules(getGrammarLessonByCode("tenses")!);
  const all=modules.flatMap(m=>m.exercises.map(e=>[e.id,[m.index,e.kind==="fill_blank"?e.acceptedAnswers:e.correctIndex]]));
  expect(Object.fromEntries(all)).toEqual({
   "tenses-ex-1":[0,1],"tenses-ex-2":[3,2],"tenses-ex-3":[1,1],
   "tenses-ex-4":[1,1],"tenses-ex-5":[3,0],"tenses-ex-6":[2,2],"tenses-ex-7":[3,0],
   "tenses-ex-x1":[0,["is attending","'s attending"]],"tenses-ex-x2":[0,2],
   "tenses-ex-x3":[1,["had worked","had been working"]],"tenses-ex-x4":[2,["will have finalized"]],
   "tenses-ex-x5":[2,0],"tenses-ex-x6":[3,["was implemented"]],
   "tenses-ex-x7":[3,["used to calculate"]],"tenses-ex-x8":[4,["had already left"]],
   "tenses-ex-x9":[4,2],"tenses-worked-example":[4,1],
  });
 });
 it("gives a separate explanation for each wrong choice",()=>{
  const modules=buildLessonMicroModules(getGrammarLessonByCode("tenses")!);
  const seen=new Set<string>();
  for(const ex of modules.flatMap(m=>m.exercises)){
   if(ex.kind==="fill_blank")continue;
   ex.options.forEach((_,i)=>{
    if(i===ex.correctIndex)return;
    const hint=tenseHint(ex.id,i);
    expect(hint).not.toBe(tenseHint(ex.id));
    seen.add(hint);
   });
  }
  expect(seen.size).toBe(33);
 });
 it("routes every former example, row and tip to the corresponding combined screen",()=>{
  const l=getGrammarLessonByCode("tenses")!;
  for(const mod of buildLessonMicroModules(l)){
   const screens=buildStudyScreens(l,mod,mod.index===4);
   screens.forEach((s,i)=>{
    if(s.kind==="content")for(const alias of s.legacyIds??[]){
     expect(parseStudyStep("?step="+alias,screens),alias).toBe(i);
    }
   });
  }
 });
});

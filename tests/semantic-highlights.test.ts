import {describe,it,expect} from "vitest";
import {LESSON_SEMANTIC_ANNOTATIONS as data} from "@/core/lessonSemanticAnnotations";
import {SEMANTIC_ROLES,splitSemanticText,semanticLabel} from "@/core/lessonSemanticRoles";
import {getGrammarLessonSummaries,getGrammarLessonByCode} from "@/core/grammarLessons";
import {getTenseDemo,TENSE_DEMOS} from "@/features/learn/lib/playground";
describe("Curated semantic highlights",()=>{
 it("preserves exact text, offsets and nonoverlapping typed spans",()=>{
  expect(Object.keys(data).length).toBe(407);
  for(const [en,spans] of Object.entries(data)){
   const split=splitSemanticText(en,spans);
   expect(split.map(s=>s.text).join("")).toBe(en);
   expect(split.flatMap(s=>s.span?[s.span]:[])).toEqual(spans);
  }
 });
 it("distinguishes possessive, adjective and noun in the reported sentence",()=>{
  const spans=data["The supervisor commended her outstanding performance."];
  expect(spans.map(s=>[s.text,s.role])).toEqual([["her","possessive"],["outstanding","adjective"],["performance","noun"]]);
  expect(new Set(spans.map(s=>SEMANTIC_ROLES[s.role].ink)).size).toBe(3);
  expect(semanticLabel(spans[0])).toBe("Tính từ sở hữu");
 });
 it("covers lesson-rule examples across all topics and all 36 tense demos",()=>{
  const missing:string[]=[];const counts:Record<string,string>={};
  for(const summary of getGrammarLessonSummaries()){
   const l=getGrammarLessonByCode(summary.tagCode)!;
   const examples=l.detailedSections?.flatMap(s=>s.rules.flatMap(r=>r.examples.map(e=>e.en)))??l.tensesDetail!.tenses.flatMap(t=>t.usages.map(u=>u.exampleEn));
   const unmarked=examples.filter(e=>!data[e]);counts[l.tagCode]=(examples.length-unmarked.length)+"/"+examples.length;missing.push(...unmarked);
  }
  console.log("Semantic coverage",counts,"missing:",missing);
  expect(missing).toEqual([]);
   // Retain curated extra examples when renaming teaching headings.
   expect(counts.subject_verb).toBe("22/22");
   expect(counts.modals).toBe("11/11");
  expect(Object.keys(TENSE_DEMOS)).toHaveLength(12);
  for(const id of Object.keys(TENSE_DEMOS))for(const form of ["affirmative","negative","question"] as const)expect(data[getTenseDemo(id,form)!.en]?.length).toBeGreaterThan(1);
 });
 it("maintains WCAG AA text contrast for each role palette",()=>{
  function lum(hex:string){const rgb=hex.slice(1).match(/../g)!.map(v=>parseInt(v,16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;}
  for(const [role,s] of Object.entries(SEMANTIC_ROLES)){const a=lum(s.ink),b=lum(s.bg);expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05),role).toBeGreaterThanOrEqual(4.5);}
 });
});

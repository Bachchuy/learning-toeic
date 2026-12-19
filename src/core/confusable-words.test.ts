import {describe,it,expect} from "vitest";
import {CONTRAST_GROUPS} from "@/data/confusable-words";
import {contrastPrompts,gradeContrast} from "./confusable-words";
describe("confusable pilot",()=>{
 it("validates unique groups/questions, source references and answer membership",()=>{
  expect(new Set(CONTRAST_GROUPS.map(g=>g.id)).size).toBe(CONTRAST_GROUPS.length);
  const questions=CONTRAST_GROUPS.flatMap(g=>g.questions);
  expect(new Set(questions.map(q=>q.id)).size).toBe(questions.length);
  for(const g of CONTRAST_GROUPS){
   expect(g.sources.length).toBeGreaterThan(0);
   expect(g.sources.every(s=>s.url.startsWith("https://dictionary.cambridge.org/"))).toBe(true);
   for(const q of g.questions){
    expect(q.sentence.match(/____/g)).toHaveLength(1);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.options).toContain(q.correct);
    expect(q.options.every(o=>g.words.some(w=>w.word===o))).toBe(true);
    expect(q.reason.length).toBeGreaterThan(10);
   }
  }
 });
 it("projects only prompt fields and scores legitimate selections",()=>{
  for(const g of CONTRAST_GROUPS){
   for(const p of contrastPrompts(g)){expect(Object.keys(p).sort()).toEqual(["id","options","sentence"]);}
   for(const q of g.questions){
    expect(gradeContrast(g,q.id,q.correct)?.correct).toBe(true);
    expect(gradeContrast(g,q.id,q.options.find(o=>o!==q.correct)!)?.correct).toBe(false);
    expect(gradeContrast(g,q.id,"not-an-option")).toBeNull();
   }
   expect(gradeContrast(g,"unknown",g.words[0].word)).toBeNull();
  }
 });
});

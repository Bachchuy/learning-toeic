import {describe,it,expect} from "vitest";
import {getGrammarLessonByCode} from "@/core/grammarLessons";
import {WORD_FORM_SUFFIX_RECAPS,WORD_FORM_TRAPS,getSuffixRecap,getWordFormTrap} from "@/core/wordFormRecap";
describe("Word Form final recap",()=>{
 it("has one meaningful example for every listed ending and only marks that ending",()=>{
  const l=getGrammarLessonByCode("word_form")!;
  expect(WORD_FORM_SUFFIX_RECAPS.map(r=>r.entries.length)).toEqual([9,8,2,5]);
  for(const r of WORD_FORM_SUFFIX_RECAPS){
   const item=l.cheatSheet.find(i=>i.signal===r.signal)!;expect(getSuffixRecap(item.signal,item.example)).toBe(r);
   for(const e of r.entries){expect(e.word.endsWith(e.ending)).toBe(true);expect(e.word.length).toBeGreaterThan(e.ending.length);expect(item.rule).toContain("-"+e.ending);expect(e.meaning).toBeTruthy();}
  }
  expect(getSuffixRecap("Other","production")).toBeUndefined();
 });
 it("matches all three actual traps and focuses only the changed word",()=>{
  const l=getGrammarLessonByCode("word_form")!;
  expect(l.traps.map(t=>getWordFormTrap(t.badExample,t.goodExample))).toEqual(WORD_FORM_TRAPS);
  for(const t of WORD_FORM_TRAPS){
   expect(t.bad.includes(t.badFocus)).toBe(true);expect(t.good.includes(t.goodFocus)).toBe(true);
   expect(t.bad.replace(t.badFocus,t.goodFocus)).toBe(t.good);
   expect(t.lead.length).toBeGreaterThan(30);expect(t.takeaway.length).toBeGreaterThan(20);
   expect(t.pattern.length).toBeGreaterThanOrEqual(3);
   expect(t.pattern.every(token=>Boolean(token.label))).toBe(true);
   if(t.extra){expect(t.extra.sentence.includes(t.extra.focus)).toBe(true);expect(t.extra.pattern.some(token=>token.text===t.extra!.focus&&token.role===t.extra!.role)).toBe(true);}

  }
 });
});

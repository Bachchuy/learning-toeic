import {describe,it,expect} from "vitest";
import {getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {getWordFamily,WORD_FAMILY_RULE} from "@/core/wordFamilyExamples";
describe("Word family teaching examples",()=>{
 it("covers all four existing families with concrete independent examples",()=>{
  const rule=buildLessonMicroModules(getGrammarLessonByCode("word_form")!)[3].section!.rules.find(r=>r.title===WORD_FAMILY_RULE)!;
  const families=rule.examples.map(e=>getWordFamily(e.en)!);
  expect(families.map(f=>f.name)).toEqual(["decide","compete","rely","succeed"]);
  expect(families.map(f=>f.entries.length)).toEqual([4,5,4,4]);
  for(const f of families){
   expect(new Set(f.entries.map(e=>e.role))).toEqual(new Set(["verb","noun","adjective","adverb"]));
   for(const e of f.entries){
    expect(e.sentence.toLowerCase().split(/[^a-zA-Z]+/)).toContain(e.word);
    expect(e.meaning.length).toBeGreaterThan(0);expect(e.translation.length).toBeGreaterThan(0);expect(e.cue.length).toBeGreaterThan(0);
   }
  }
  expect(families[1].entries.filter(e=>e.role==="noun").map(e=>e.word)).toEqual(["competition","competitor"]);
 });
});

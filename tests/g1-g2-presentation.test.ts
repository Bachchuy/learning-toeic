import {describe,it,expect} from "vitest";
import {getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {LESSON_SEMANTIC_ANNOTATIONS as data} from "@/core/lessonSemanticAnnotations";
import {splitInlineEnglish} from "@/features/learn/components/inline-english";
import {getRuleFocusSpans,VERB_SUFFIX_RULE,splitSemanticText} from "@/core/lessonSemanticRoles";
describe("G1–G2 presentation coverage",()=>{
 it("highlights only authored suffixes in the verb suffix rule",()=>{
  const rule=buildLessonMicroModules(getGrammarLessonByCode("word_form")!)[3].section!.rules.find(r=>r.title===VERB_SUFFIX_RULE)!;
  expect(rule.examples.map(e=>getRuleFocusSpans(rule.title,e.en)!.map(s=>s.text))).toEqual([["ify"],["en"],["ize"],["ate"],["ify"],["ise"]]);
  for(const e of rule.examples){const spans=getRuleFocusSpans(rule.title,e.en)!;expect(splitSemanticText(e.en,spans).map(s=>s.text).join("")).toBe(e.en);expect(spans.every(s=>s.role==="verbSuffix")).toBe(true);}
  expect(getRuleFocusSpans("Main Verb",rule.examples[0].en)).toBeUndefined();
  expect(getRuleFocusSpans(rule.title,"The office is expensive.")).toEqual([]);
 });
 it("retains Vietnamese and marks reviewed English phrases",()=>{
  for(const [sentence,words] of [
   ["Tính từ đứng trước danh từ; ví dụ a great success: great bổ nghĩa cho success.",["a great success","great","success"]],
   ["Trong cụm remains quiet, từ nào mô tả trạng thái?",["remains quiet"]],
   ["Trạng từ đầu câu như unfortunately có thể bổ nghĩa cho toàn mệnh đề.",["unfortunately"]]
  ] as const){const parts=splitInlineEnglish(sentence);expect(parts.map(s=>s.text).join("")).toBe(sentence);expect(parts.filter(s=>s.english).map(s=>s.text)).toEqual([...words]);}
 });
 it("covers each listed linking verb, all three object complement verbs and all four auxiliary cases",()=>{
  const m=buildLessonMicroModules(getGrammarLessonByCode("word_form")!);
  const rules=m[1].section!.rules;
  expect(rules[1].examples.flatMap(e=>data[e.en].filter(s=>s.role==="linkingVerb").map(s=>s.text))).toEqual(expect.arrayContaining(["remains","are","become","stays","seems","appears","look"]));
  expect(rules[2].examples.flatMap(e=>data[e.en].filter(s=>s.role==="verb").map(s=>s.text))).toEqual(expect.arrayContaining(["keep","find","makes"]));
  const adv=m[2].section!.rules;
  for(const role of ["auxiliary","modal","ing","participle"])expect(adv[0].examples.some(e=>data[e.en].some(s=>s.role===role))).toBe(true);
  const end=adv[2].examples.filter(e=>data[e.en].some(s=>s.role==="adverb"&&s.start+s.text.length===e.en.length-1));
  expect(end.map(e=>e.en)).toEqual(expect.arrayContaining(["The assistant checked the figures carefully.","The guests waited patiently."]));
 });
});

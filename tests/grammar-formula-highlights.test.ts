import { describe, expect, it } from "vitest";
import { getGrammarLessonByCode, getGrammarLessonSummaries } from "@/core/grammarLessons";
import { highlightFormulaNotation, splitFormulaDisplayRows } from "@/core/grammarFormulaHighlights";
import { LESSON_SEMANTIC_ANNOTATIONS } from "@/core/lessonSemanticAnnotations";

describe("Semantic formula rendering",()=>{
  it("preserves every rule formula and highlights its grammatical focus",()=>{
    const missing:string[]=[];
    let total=0;
    for(const summary of getGrammarLessonSummaries()){
      const lesson=getGrammarLessonByCode(summary.tagCode)!;
      for(const rule of lesson.detailedSections?.flatMap(section=>section.rules)??[]){
        if(!rule.formula)continue;
        total++;
        const parts=highlightFormulaNotation(rule.formula);
        expect(parts.map(p=>p.text).join("")).toBe(rule.formula);
        if(!parts.some(p=>p.role))missing.push(rule.formula);
      }
    }
    expect(total).toBeGreaterThan(70);
    expect(missing).toEqual([]);
  });
  it("keeps the modal perfect construction together and separates the participle",()=>{
    const formula="should have + V3 (đáng lẽ nên làm)  |  must have + V3 (chắc hẳn đã xảy ra)";
    expect(highlightFormulaNotation(formula).filter(p=>p.role)).toEqual([
      {text:"should have",role:"modal"},{text:"V3",role:"participle"},
      {text:"must have",role:"modal"},{text:"V3",role:"participle"},
    ]);
    for(const [sentence,phrase] of [
      ["The technician should have checked the wiring before activating the machine.","should have"],
      ["Mr. Lee must have missed the announcement because he was not in the auditorium.","must have"],
    ])expect(LESSON_SEMANTIC_ANNOTATIONS[sentence].map(s=>s.text)).toContain(phrase);
  });
  it("splits comparisons into grammatical rows without splitting internal alternatives",()=>{
    expect(splitFormulaDisplayRows("LIÊN TỪ: Although / Even though / Though + S + V  |  GIỚI TỪ: Despite / In spite of + Noun / V-ing")).toEqual([
      "LIÊN TỪ: Although / Even though / Though + S + V","GIỚI TỪ: Despite / In spite of + Noun / V-ing",
    ]);
    expect(splitFormulaDisplayRows("A + (B | C) vs D + [E | F]")).toEqual(["A + (B | C)","D + [E | F]"]);
    expect(splitFormulaDisplayRows("should have + V3 (đáng lẽ nên làm) | must have + V3")).toHaveLength(2);
  });
  it("does not mistake ordinary explanatory prose for formula notation",()=>{
    const text="Hiện tại có thể kể thói quen, trạng thái hoặc điều đang diễn ra.";
    expect(highlightFormulaNotation(text)).toEqual([{text}]);
  });
  it("distinguishes gerund and infinitive from their prefixes",()=>{
    expect(highlightFormulaNotation("used to + V-inf | be used to + V-ing").filter(p=>p.role)).toEqual([
      {text:"used to",role:"fixedPhrase"},{text:"V-inf",role:"infinitive"},
      {text:"be used to",role:"fixedPhrase"},{text:"V-ing",role:"ing"},
    ]);
  });
});

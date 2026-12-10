import {describe,it,expect} from "vitest";
import {compareDictation,tokenizeDictation} from "./listening-practice";
describe("dictation alignment",()=>{
  it("ignores case and punctuation",()=>expect(compareDictation("We're ready, now.","WE’RE ready now!").exact).toBe(true));
  it("aligns missing words without cascading mismatches",()=>{const r=compareDictation("Please send the revised invoice","Please send revised invoice");expect(r.deletions).toBe(1);expect(r.matches).toBe(4);expect(r.wordErrorRate).toBe(.2);});
  it("identifies a substitution",()=>expect(compareDictation("the final report","the daily report").substitutions).toBe(1));
  it("counts extra words without hiding them",()=>{const r=compareDictation("send it","please send it today");expect(r.insertions).toBe(2);expect(r.wordErrorRate).toBe(1);});
  it("allows WER above 100 percent",()=>expect(compareDictation("yes","no not today").wordErrorRate).toBe(3));
  it("handles blank reference and empty answer",()=>{expect(compareDictation("","hello").wordErrorRate).toBeNull();expect(compareDictation("hello world","").deletions).toBe(2);});
  it("does not equate contractions and expansions",()=>expect(compareDictation("we'll go","we will go").exact).toBe(false));
  it("handles hyphens as word boundaries",()=>expect(tokenizeDictation("part-time, 2026")).toEqual(["part","time","2026"]));
  it("bounds input size",()=>expect(()=>compareDictation("one","word ".repeat(251))).toThrow(RangeError));
});

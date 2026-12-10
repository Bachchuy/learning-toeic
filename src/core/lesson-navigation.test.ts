import { describe, it, expect } from "vitest";
import { parseLessonPart, buildLessonPartUrl, splitGrammarFormula } from "./lesson-navigation";

describe("grammar formula visualizer", () => {
  it("preserves explicit tokens", () => expect(splitGrammarFormula("S + have/has + V3/V-ed")).toEqual(["S", "have/has", "V3/V-ed"]));
  it.each(["S + V(s/es) / be (am/is/are)", "S + V → O", "Động từ + danh từ", "S + ", "A + B: example"])("keeps ambiguous notation as text: %s", formula => expect(splitGrammarFormula(formula)).toBeNull());
});

describe("lesson URL navigation", () => {
  it.each(["", "?part=0", "?part=-1", "?part=2abc", "?part=2.1", "?part=999", "?part=Infinity"])("falls back safely for %s", search => {
    expect(parseLessonPart(search, 5)).toBe(0);
  });
  it("reads valid one-based part", () => expect(parseLessonPart("?part=3", 5)).toBe(2));
  it("preserves unrelated query params and removes previous section anchor", () => {
    expect(buildLessonPartUrl("http://localhost/learn/tenses?ref=dashboard&part=2#lesson-practice", 3))
      .toBe("/learn/tenses?ref=dashboard&part=4");
  });
});

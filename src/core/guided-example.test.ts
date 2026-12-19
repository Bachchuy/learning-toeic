import {describe,it,expect} from "vitest";
import {guidedExampleParts} from "./guided-example";
describe("source-safe guided example emphasis",()=>{
 it("matches whole words, ignores case, preserves punctuation and substrings",()=>{
  const s="A Hotel is not a hotelier's hotel.";
  const p=guidedExampleParts(s,"hotel");
  expect(p.map(x=>x.text).join("")).toBe(s);
  expect(p.filter(x=>x.highlight).map(x=>x.text)).toEqual(["Hotel","hotel"]);
 });
 it("handles multiword expressions without guessing inflections",()=>{
  expect(guidedExampleParts("We get in touch today.","get in touch").filter(x=>x.highlight).map(x=>x.text)).toEqual(["get in touch"]);
  expect(guidedExampleParts("She acquired it.","acquire").some(x=>x.highlight)).toBe(false);
 });
 it("escapes regex syntax and ignores absent or punctuation-only targets",()=>{
  expect(guidedExampleParts("Use C++ today.","C++").filter(x=>x.highlight).map(x=>x.text)).toEqual(["C++"]);
  expect(guidedExampleParts("Nothing here.","").some(x=>x.highlight)).toBe(false);
  expect(guidedExampleParts("A sentence.","...").some(x=>x.highlight)).toBe(false);
 });
});

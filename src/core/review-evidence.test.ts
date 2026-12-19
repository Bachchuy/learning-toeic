import {describe,it,expect} from "vitest";
import {allowedRecallRatings,typedEvidence,isRatingAllowed} from "./review-evidence";
describe("V04C conservative recall evidence",()=>{
 it("preserves first failure even after corrected input",()=>{
  expect(typedEvidence(true,false,true)).toBe("typed-miss");
  expect(typedEvidence(true,true,false)).toBe("typed-assisted");
  expect(typedEvidence(false,false,false)).toBe("typed-miss");
  expect(typedEvidence(true,false,false)).toBe("typed-exact");
 });
 it("rejects positive rating after assistance or failure",()=>{
  for(const e of ["typed-miss","typed-assisted","flashcard-assisted"]){expect(allowedRecallRatings(e)).toEqual([1]);expect(isRatingAllowed(e,3)).toBe(false);expect(isRatingAllowed(e,4)).toBe(false);}
  expect(allowedRecallRatings("typed-exact")).toEqual([1,2,3,4]);
  expect(allowedRecallRatings("flashcard-self")).toEqual([1,2,3,4]);
 });
 it("fails closed on recognition, speech and unknown evidence",()=>{
  for(const e of ["quiz","listen_repeat","recognition","exposure",undefined,null,{}])expect(allowedRecallRatings(e)).toEqual([]);
 });
});

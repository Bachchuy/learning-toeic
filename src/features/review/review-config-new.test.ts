import {describe,it,expect} from "vitest";
import {buildReviewFilterKey,buildReviewUrl} from "./review-config";
describe("explicit enrollment routing",()=>{
 const base={notebookId:"nb",topic:"Travel",limit:100,studyAll:false,excludeDeck:"it-vocab"};
 it("keeps enrollment isolated and caps URL batch to 20",()=>{
  const href=buildReviewUrl({...base,newOnly:true});
  expect(href).toBe("/review?notebookId=nb&topic=Travel&limit=20&newOnly=true&excludeDeck=it-vocab");
  expect(buildReviewFilterKey({...base,newOnly:true})).not.toBe(buildReviewFilterKey(base));
 });
 it("explicit practice takes precedence over enrollment",()=>{
  const config={...base,studyAll:true,newOnly:true};
  expect(buildReviewUrl(config)).not.toContain("newOnly");
  expect(buildReviewFilterKey(config)).toBe(buildReviewFilterKey({...base,studyAll:true}));
 });
});

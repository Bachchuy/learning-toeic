import {describe,it,expect} from "vitest";
import {findUniqueReadingEvidence} from "./reading-evidence";
describe("exact reading evidence",()=>{
  it("returns exact unique original offsets",()=>expect(findUniqueReadingEvidence("First. Submit by Friday. End."," Submit by Friday. ")).toEqual({start:7,end:24}));
  it("does not infer paraphrased, ambiguous, absent or tiny clues",()=>{
    expect(findUniqueReadingEvidence("Submit by Friday. Submit by Friday.","Submit by Friday.")).toBeNull();
    expect(findUniqueReadingEvidence("Submit by Friday.","Deadline is Friday")).toBeNull();
    expect(findUniqueReadingEvidence("Friday","Friday")).toBeNull();
    expect(findUniqueReadingEvidence("Submit by Friday.")).toBeNull();
    expect(findUniqueReadingEvidence("aaaaaaa".repeat(3),"aaaaaaaa")).toBeNull();
  });
});

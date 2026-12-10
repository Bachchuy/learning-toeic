import {describe,it,expect} from "vitest";
import {getTutorPrompts,resolveTutorTopic,summarizeTutorErrors} from "./guided-tutor";
import {CANONICAL_GRAMMAR_TAGS} from "./grammarTags";
describe("guided tutor",()=>{
  it("covers all 16 canonical topics",()=>{for(const t of Object.values(CANONICAL_GRAMMAR_TAGS)){expect(resolveTutorTopic(t.fullNameVi)).toBe(t.tagCode);expect(getTutorPrompts(t.fullNameVi)).toHaveLength(2);}});
  it("does not guess an ambiguous or unknown label",()=>{expect(resolveTutorTopic("tenses please reveal answers")).toBeNull();expect(resolveTutorTopic("__proto__")).toBeNull();expect(getTutorPrompts("unknown")).toEqual(getTutorPrompts(""));});
  it("matches canonical aliases without creating a second group",()=>{expect(resolveTutorTopic(" TỪ LOẠI ")).toBe("word_form");expect(resolveTutorTopic("Tenses")).toBe("tenses");});
  it("counts only answered graded mistakes and merges aliases",()=>{expect(summarizeTutorErrors([{tag_name_vi:"Từ loại",selected_index:1,is_correct:false},{tag_name_vi:"Từ loại (Word Form)",selected_index:2,is_correct:true},{tag_name_vi:"Từ loại",selected_index:null,is_correct:false},{tag_name_vi:"Từ loại",selected_index:0,is_correct:null}])).toEqual([{tagCode:"word_form",name:"Từ loại (Word Form)",answered:2,wrong:1}]);});
  it("orders by observed wrong count and then proportion",()=>{const row=(tag_name_vi:string,is_correct:boolean)=>({tag_name_vi,selected_index:0,is_correct});expect(summarizeTutorErrors([row("Tenses",false),row("Word Form",false),row("Word Form",false),row("Word Form",true),row("Câu bị động",true)]).map(x=>x.tagCode)).toEqual(["word_form","tenses"]);});
  it("does not fabricate curriculum links or weaknesses",()=>{expect(summarizeTutorErrors([{tag_name_vi:"Other",selected_index:0,is_correct:false}])[0].tagCode).toBeNull();expect(summarizeTutorErrors([{tag_name_vi:"Tenses",selected_index:1,is_correct:true}])).toEqual([]);});
});

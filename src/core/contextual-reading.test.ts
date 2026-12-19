import {describe,it,expect} from "vitest";
import {CONTEXT_PASSAGES} from "@/data/contextual-reading";
import {getCuratedDeckById} from "@/data/curated-decks";
import {guidedExampleParts} from "./guided-example";
import {readingProjection,gradeReading} from "./contextual-reading";
describe("V05D workplace reading",()=>{
 it("validates unique IDs and exact supporting source entries",()=>{
  const rows=getCuratedDeckById("essential-600")!.items;
  expect(new Set(CONTEXT_PASSAGES.map(p=>p.id)).size).toBe(CONTEXT_PASSAGES.length);
  const ids=CONTEXT_PASSAGES.flatMap(p=>p.questions.map(q=>q.id));
  expect(new Set(ids).size).toBe(ids.length);
  for(const p of CONTEXT_PASSAGES){
   const text=p.paragraphs.join("\n");
   expect(p.questions.length).toBeGreaterThan(0);
   for(const w of p.words){expect(rows[w.sourceIndex].word.toLowerCase()).toBe(w.word.toLowerCase());expect(guidedExampleParts(text,w.word).some(x=>x.highlight)).toBe(true);}
   for(const q of p.questions){expect(q.options).toHaveLength(4);expect(new Set(q.options).size).toBe(4);expect(q.options).toContain(q.correct);expect(text.includes(q.evidence)).toBe(true);expect(q.reason.length).toBeGreaterThan(10);}
  }
 });
 it("never projects the answer, rationale or evidence field",()=>{
  for(const p of CONTEXT_PASSAGES){
   const projection=readingProjection(p);
   expect(Object.keys(projection.lesson).sort()).toEqual(["id","kind","paragraphs","title"]);
   for(const q of projection.prompts)expect(Object.keys(q).sort()).toEqual(["id","options","stem"]);
   for(const q of p.questions){
    expect(gradeReading(p,q.id,q.correct)).toMatchObject({correct:true,evidence:q.evidence});
    expect(gradeReading(p,q.id,q.options.find(o=>o!==q.correct)!)?.correct).toBe(false);
    expect(gradeReading(p,q.id,"unlisted")).toBeNull();
   }
  }
 });
});

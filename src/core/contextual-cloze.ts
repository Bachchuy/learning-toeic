import {guidedExampleParts} from "./guided-example";
import {normalizeRecall,guidedSize} from "./guided-vocab";
import type {CuratedVocabItem} from "@/data/curated-decks";

export type ClozePrompt={id:number;before:string;after:string;meaning:string;pos:string};
export type ClozeItem={prompt:ClozePrompt;target:string;sentence:string;translation:string;topic:string};
export type ClozeFeedback={correct:boolean;target:string;sentence:string;translation:string};
export type ClozeResult={ok:true;feedback:ClozeFeedback}|{ok:false;error:string};

/** Literal source transformation, never invent an inflection or distractor. */
export function makeCloze(item:CuratedVocabItem,id:number):ClozeItem|null{
 const target=item.word?.trim(),sentence=item.example?.trim(),meaning=item.meaning?.trim();
 if(!target||!sentence||!meaning||target.length>100||sentence.length>400||meaning.length>250||!/[a-z]/i.test(target))return null;
 if(/[_\u2026]|\.{3}/u.test(sentence)||guidedExampleParts(meaning,target).some(p=>p.highlight))return null;
 const parts=guidedExampleParts(sentence,target);
 if(parts.filter(p=>p.highlight).length!==1)return null;
 const i=parts.findIndex(p=>p.highlight);
 const before=parts.slice(0,i).map(p=>p.text).join(""),after=parts.slice(i+1).map(p=>p.text).join("");
 if((before+after).toLowerCase().includes(target.toLowerCase())||!/[a-z]{2,}/i.test(before+after))return null;
 // The exact source spelling may differ in capitalization, never in lexical form.
 return {prompt:{id,before,after,meaning,pos:item.part_of_speech||""},target:parts[i].text,sentence,translation:item.example_translation||"",topic:item.topic||""};
}
export function eligibleCloze(items:CuratedVocabItem[],topic=""){
 const seen=new Set<string>();
 return items.flatMap((item,i)=>{
  if(topic&&item.topic!==topic)return [];
  const cloze=makeCloze(item,i);
  if(!cloze)return [];
  const key=normalizeRecall(cloze.target);
  if(seen.has(key))return [];
  seen.add(key);return [cloze];
 });
}
export function clozeBatch(items:ClozeItem[],size:unknown,page:unknown){
 const limit=guidedSize(size);
 const pages=Math.max(1,Math.ceil(items.length/limit));
 const n=typeof page==="string"&&/^[1-9]\d{0,8}$/.test(page)?Number(page):1;
 const current=Math.min(n,pages);
 return {prompts:items.slice((current-1)*limit,current*limit).map(x=>x.prompt),page:current,pages,total:items.length};
}
export function gradeCloze(item:ClozeItem,answer:string):ClozeFeedback{
 return {correct:!!normalizeRecall(answer)&&normalizeRecall(answer)===normalizeRecall(item.target),target:item.target,sentence:item.sentence,translation:item.translation};
}

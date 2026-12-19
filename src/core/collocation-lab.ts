import {guidedExampleParts} from "./guided-example";
import {guidedSize,normalizeRecall} from "./guided-vocab";
import {learningMetadata} from "./vocab-content-quality";
import type {CuratedVocabItem} from "@/data/curated-decks";

export type CollocationCard={id:string;keyword:string;meaning:string;topic:string;phrase:string;before:string;after:string;target:string;example?:string;translation?:string};
const norm=(s:string)=>s.trim().replace(/\s+/g," ").toLowerCase();
export function collocationCards(rows:CuratedVocabItem[],topic=""):CollocationCard[]{
 const seen=new Set<string>();
 const cards:CollocationCard[]=[];
 rows.forEach((row,i)=>{
  if(topic&&row.topic!==topic)return;
  const keyword=row.word?.trim(),meaning=row.meaning?.trim();
  if(!keyword||!meaning||keyword.length>100||meaning.length>250)return;
  const meta=learningMetadata({collocations:row.collocations,synonyms:row.synonyms});
  (meta?.collocations||[]).forEach((raw,j)=>{
   if(typeof raw!=="string")return;
   const phrase=raw.trim();
   if(phrase.length>100||!/^[a-z]+(?:[ '-][a-z]+)*$/i.test(phrase)||phrase.split(/\s+/).length<2||phrase.split(/\s+/).length>7)return;
   const parts=guidedExampleParts(phrase,keyword);
   if(parts.filter(p=>p.highlight).length!==1)return;
   const k=parts.findIndex(p=>p.highlight);
   const left=parts.slice(0,k).map(p=>p.text).join("");
   const right=parts.slice(k+1).map(p=>p.text).join("");
   if((left&&!/\s$/.test(left))||(right&&!/^\s/.test(right)))return;
   // Mask one complete contiguous partner, retaining all other source tokens.
   const hideLeft=Boolean(left.trim())&&(!right.trim()||left.trim().split(/\s+/).length>=right.trim().split(/\s+/).length);
   const target=(hideLeft?left:right).trim();
   if(!target||!/[a-z]/i.test(target)||norm(target)===norm(keyword))return;
   const before=hideLeft?"":left+parts[k].text+(right.match(/^\s*/)?.[0]||"");
   const after=hideLeft?(left.match(/\s*$/)?.[0]||"")+parts[k].text+right:"";
   if(norm(before+target+after)!==norm(phrase)||guidedExampleParts(before+after,target).some(p=>p.highlight))return;
   const key=norm(phrase);
   if(seen.has(key))return;
   seen.add(key);
   const sentence=row.example?.trim();
   const example=sentence&&guidedExampleParts(sentence,phrase).some(p=>p.highlight)?sentence:undefined;
   cards.push({id:i+":"+j,keyword,meaning,topic:row.topic||"",phrase,before,after,target,example,translation:example?row.example_translation:undefined});
  });
 });
 return cards;
}
/** Identical visible recall prompts form a single practice unit. Never split alternatives across pages. */
export function collocationGroups(cards:CollocationCard[]){
 const groups=new Map<string,CollocationCard[]>();
 for(const card of cards){
  // Separate senses: express concern (verb) vs express delivery (adjective).
  const key=JSON.stringify([norm(card.before),norm(card.after),norm(card.keyword),norm(card.meaning)]);
  const existing=groups.get(key);
  if(existing)existing.push(card);else groups.set(key,[card]);
 }
 return [...groups.values()];
}
export function collocationBatch(cards:CollocationCard[],size:unknown,page:unknown){
 const groups=collocationGroups(cards);
 const limit=guidedSize(size),pages=Math.max(1,Math.ceil(groups.length/limit));
 const requested=typeof page==="string"&&/^[1-9]\d{0,8}$/.test(page)?Number(page):1;
 const current=Math.min(pages,requested);
 return {cards:groups.slice((current-1)*limit,current*limit).flat(),page:current,pages};
}
export function matchCollocationGroup(group:CollocationCard[],answer:string){
 return group.find(c=>matchesCollocation(c,answer));
}
export function matchesCollocation(card:CollocationCard,answer:string){return !!normalizeRecall(answer)&&normalizeRecall(answer)===normalizeRecall(card.target);}

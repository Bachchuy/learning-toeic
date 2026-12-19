import type { VocabEntry, VocabMetadata } from "@/features/vocab/types";
import { learningMetadata } from "./vocab-content-quality";

export const GUIDED_SIZES = [5, 10, 20] as const;
export type GuidedSize = (typeof GUIDED_SIZES)[number];
export type GuidedWord = {
  id: string; word: string; meaning: string; pos?: string; phonetic?: string;
  audioUrl?: string; topic: string; example?: string; translation?: string; metadata?: VocabMetadata;
};
export function guidedSize(value: unknown): GuidedSize {
  return value === "5" ? 5 : value === "20" ? 20 : 10;
}
export function savedNewWords(entries: VocabEntry[], excludedNotebook?: string): GuidedWord[] {
  return entries.filter(e => e.card?.state === 0 && e.card.reps === 0 && (!excludedNotebook || e.notebook_id !== excludedNotebook))
    .filter(e => e.word.trim() && e.meaning.trim())
    .map(e => {
      const metadata = learningMetadata(e.metadata);
      const example = metadata?.toeic_example?.trim() || e.context_sentence;
      const translation = metadata?.toeic_example?.trim()
        ? metadata.toeic_example_translation || (example === e.context_sentence ? e.context_translation : undefined)
        : e.context_translation;
      return {id:e.id,word:e.word,meaning:e.meaning,pos:e.part_of_speech,phonetic:e.phonetic || metadata?.phonetic,
        audioUrl:e.audio_url || metadata?.audio_url,topic:metadata?.topic?.trim() || "Chưa phân loại",example,translation,metadata};
    });
}
export function normalizeRecall(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").trim().replace(/\s+/g," ").replace(/[.!?,;:…]+$/u,"").trim();
}
export function guidedBatch(words: GuidedWord[], topic: string, limit: GuidedSize, requestedPage: unknown = "1") {
  const seen = new Set<string>();
  const eligible=words.filter(w => (!topic || w.topic === topic) && normalizeRecall(w.word) && w.meaning.trim())
    .filter(w => { const key = normalizeRecall(w.word); if(seen.has(key)) return false; seen.add(key); return true; });
  const total=eligible.length;
  const pages=Math.max(1,Math.ceil(total/limit));
  const parsed=typeof requestedPage==="string" && /^[1-9]\d{0,8}$/.test(requestedPage)?Number(requestedPage):1;
  const page=Math.min(parsed,pages);
  const offset=(page-1)*limit;
  return {words:eligible.slice(offset,offset+limit),page,pages,total,offset};
}
export function selectGuidedWords(words: GuidedWord[], topic: string, limit: GuidedSize): GuidedWord[] {
  return guidedBatch(words,topic,limit).words;
}
export type GuidedPhase = "learn" | "meaning" | "recall" | "retry" | "summary";
export type GuidedState = {
  phase:GuidedPhase; index:number; revealed:boolean;
  meaningKnown:(boolean|null)[]; recallCorrect:(boolean|null)[];
  retryCorrect:(boolean|null)[]; retryOrder:number[];
};
export const initialGuidedState: GuidedState = {phase:"learn",index:0,revealed:false,meaningKnown:[],recallCorrect:[],retryCorrect:[],retryOrder:[]};
export type GuidedEvent = {type:"advance"} | {type:"reveal"} | {type:"meaning";known:boolean} | {type:"recall";answer:string} | {type:"skip"} | {type:"retry"};
/** Stable, phase-specific permutation: no hydration randomness or position-based scoring. */
function shuffledOrder(length:number,seed:number):number[]{
  const order=Array.from({length},(_,i)=>i);
  let n=seed>>>0;
  for(let i=length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[order[i],order[j]]=[order[j],order[i]];}
  if(length>1 && order.every((v,i)=>v===i))order.push(order.shift()!);
  return order;
}
export function guidedOrder(state:GuidedState,words:GuidedWord[]):number[]{
  if(state.phase==="retry")return state.retryOrder;
  if(state.phase==="learn"||state.phase==="summary")return words.map((_,i)=>i);
  const seed=words.reduce((n,w)=>{for(const c of w.id)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n;},17);
  const meaning=shuffledOrder(words.length,seed);
  if(state.phase==="meaning")return meaning;
  const recall=shuffledOrder(words.length,seed^0x9e3779b9);
  if(words.length>2 && recall.every((v,i)=>v===meaning[i]))recall.push(recall.shift()!);
  return recall;
}
export function guidedWordIndex(state:GuidedState,words:GuidedWord[]):number {
  return guidedOrder(state,words)[state.index]??-1;
}
export function guidedNeedsRetry(state:GuidedState):number[]{
  return state.recallCorrect.flatMap((correct,i)=>correct===false && state.retryCorrect[i]!==true?[i]:[]);
}
function setResult(values:(boolean|null)[],index:number,value:boolean,length:number){
  return Array.from({length},(_,i)=>i===index?value:values[i]??null);
}
export function guidedTransition(state:GuidedState,event:GuidedEvent,words:GuidedWord[]):GuidedState {
  if(!words.length)return state;
  if(state.phase==="summary"){
    const retryOrder=guidedNeedsRetry(state);
    return event.type==="retry"&&retryOrder.length&&!state.retryOrder.length
      ?{...state,phase:"retry",index:0,revealed:false,retryOrder}:state;
  }
  const order=guidedOrder(state,words);
  const current=order[state.index];
  if(current===undefined||!words[current])return state;
  const next=(phase:GuidedPhase, patch:Partial<GuidedState>={}):GuidedState => ({
    ...state,...patch,phase:state.index+1<order.length?state.phase:phase,index:state.index+1<order.length?state.index+1:0,revealed:false
  });
  if(state.phase==="learn" && event.type==="advance")return next("meaning");
  if(state.phase==="meaning"){
    if(event.type==="reveal")return state.revealed?state:{...state,revealed:true};
    if(event.type==="meaning" && state.revealed)return next("recall",{meaningKnown:setResult(state.meaningKnown,current,event.known,words.length)});
  }
  if(state.phase==="recall"||state.phase==="retry"){
    if((event.type==="recall" && normalizeRecall(event.answer)) || event.type==="skip"){
      if(state.revealed)return state;
      const correct=event.type==="recall" && normalizeRecall(event.answer)===normalizeRecall(words[current].word);
      return state.phase==="retry"
        ? {...state,revealed:true,retryCorrect:setResult(state.retryCorrect,current,correct,words.length)}
        : {...state,revealed:true,recallCorrect:setResult(state.recallCorrect,current,correct,words.length)};
    }
    if(event.type==="advance" && state.revealed)return next("summary");
  }
  return state;
}

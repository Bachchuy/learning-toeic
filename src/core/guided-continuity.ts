import { guidedTransition, guidedWordIndex, initialGuidedState, normalizeRecall, type GuidedEvent, type GuidedState, type GuidedWord } from "./guided-vocab";

export type CheckpointEvent="advance"|"reveal"|"known"|"unknown"|"correct"|"missed"|"retry";
const allowed=new Set<CheckpointEvent>(["advance","reveal","known","unknown","correct","missed","retry"]);
export type GuidedCheckpoint={href:string; fingerprint:string; updatedAt:number; events:CheckpointEvent[]; completed:boolean; count:number; correct:number};
export const MAX_CHECKPOINTS=30;
export const MAX_EVENTS=200;

export function encodeGuidedEvent(event:GuidedEvent,word:GuidedWord):CheckpointEvent{
  switch(event.type){
    case "meaning":return event.known?"known":"unknown";
    case "recall":return normalizeRecall(event.answer)===normalizeRecall(word.word)?"correct":"missed";
    case "skip":return "missed";
    default:return event.type;
  }
}
/** Replay only permitted transitions. No learner free text or source words are stored. */
export function replayGuidedEvents(events:CheckpointEvent[],words:GuidedWord[]):GuidedState|null{
  if(events.length>MAX_EVENTS||!words.length)return null;
  let state=initialGuidedState;
  for(const e of events){
    if(!allowed.has(e))return null;
    const word=words[guidedWordIndex(state,words)];
    if(!word)return null;
    const event:GuidedEvent=e==="known"||e==="unknown"?{type:"meaning",known:e==="known"}:
      e==="correct"?{type:"recall",answer:word.word}:e==="missed"?{type:"skip"}:{type:e};
    const next=guidedTransition(state,event,words);
    if(next===state)return null;
    state=next;
  }
  return state;
}
export function validGuidedHref(href:string):boolean{
  if(!href.startsWith("/vocab/guided?")||href.length>1024||/[#\r\n]/.test(href))return false;
  const p=new URLSearchParams(href.slice("/vocab/guided?".length));
  if(p.size!==5||p.get("start")!=="1"||!["5","10","20"].includes(p.get("size")||"")||!/^[1-9]\d{0,8}$/.test(p.get("page")||""))return false;
  return Boolean(p.get("source")&&p.has("topic")&&["start","source","topic","size","page"].every(k=>p.getAll(k).length===1));
}
export function parseGuidedCheckpoints(raw:string):GuidedCheckpoint[]{
  try{
    const data:unknown=JSON.parse(raw);
    if(!Array.isArray(data)||data.length>MAX_CHECKPOINTS)return [];
    return data.filter((x):x is GuidedCheckpoint=>Boolean(x&&typeof x==="object"&&typeof x.href==="string"&&validGuidedHref(x.href)&&typeof x.fingerprint==="string"&&/^[a-f0-9]{64}$/.test(x.fingerprint)&&Number.isSafeInteger(x.updatedAt)&&x.updatedAt>0&&Array.isArray(x.events)&&x.events.length>0&&x.events.length<=MAX_EVENTS&&x.events.every((e:CheckpointEvent)=>allowed.has(e))&&typeof x.completed==="boolean"&&Number.isInteger(x.count)&&x.count>=1&&x.count<=20&&Number.isInteger(x.correct)&&x.correct>=0&&x.correct<=x.count))
      .map(x=>({href:x.href,fingerprint:x.fingerprint,updatedAt:x.updatedAt,events:x.events,completed:x.completed,count:x.count,correct:x.correct}));
  }catch{return [];}
}
export function upsertGuidedCheckpoint(records:GuidedCheckpoint[],record:GuidedCheckpoint){
  return [record,...records.filter(x=>x.href!==record.href)].slice(0,MAX_CHECKPOINTS);
}
export function restoreGuidedCheckpoint(records:GuidedCheckpoint[],href:string,fingerprint:string,words:GuidedWord[]){
  const record=records.find(r=>r.href===href&&r.fingerprint===fingerprint);
  if(!record)return null;
  const state=replayGuidedEvents(record.events,words);
  if(!state||record.count!==words.length||record.completed!==(state.phase==="summary"||state.phase==="retry")||record.correct!==state.recallCorrect.filter(Boolean).length)return null;
  return {state,events:record.events};
}

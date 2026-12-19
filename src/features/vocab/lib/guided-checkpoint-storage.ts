"use client";
import {useCallback,useSyncExternalStore} from "react";
import {parseGuidedCheckpoints,upsertGuidedCheckpoint,type GuidedCheckpoint} from "@/core/guided-continuity";
const EVENT="toeic:guided-checkpoints";
export function guidedStorageKey(userId:string){return "toeic_guided_v1:user:"+userId;}
function raw(key:string){try{return window.localStorage.getItem(key)||"[]";}catch{return "[]";}}
export function readGuidedCheckpoints(key:string){return parseGuidedCheckpoints(raw(key));}
export function writeGuidedCheckpoint(key:string,record:GuidedCheckpoint){
  try{window.localStorage.setItem(key,JSON.stringify(upsertGuidedCheckpoint(readGuidedCheckpoints(key),record)));window.dispatchEvent(new Event(EVENT));return true;}catch{return false;}
}
export function clearGuidedCheckpoints(key:string,href?:string){
  try{if(href)window.localStorage.setItem(key,JSON.stringify(readGuidedCheckpoints(key).filter(r=>r.href!==href)));else window.localStorage.removeItem(key);window.dispatchEvent(new Event(EVENT));return true;}catch{return false;}
}
const empty=()=>"[]";
export function useGuidedCheckpoints(key:string){
  const subscribe=useCallback((notify:()=>void)=>{const onStorage=(e:StorageEvent)=>{if(e.key===key||e.key===null)notify();};window.addEventListener("storage",onStorage);window.addEventListener(EVENT,notify);return ()=>{window.removeEventListener("storage",onStorage);window.removeEventListener(EVENT,notify);};},[key]);
  const snapshot=useCallback(()=>raw(key),[key]);
  return parseGuidedCheckpoints(useSyncExternalStore(subscribe,snapshot,empty));
}
const noop=()=>()=>{};
export function useClientReady(){return useSyncExternalStore(noop,()=>true,()=>false);}

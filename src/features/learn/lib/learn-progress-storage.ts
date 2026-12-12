"use client";

import { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";
import {advanceReview,REVIEW_TOPICS,type ReviewKey,type ReviewOutcome,type ReviewVariant} from "./adaptive-review";

export const LEARN_PROGRESS_STORAGE_KEY = "toeic_learn_progress_v1";
export const LearnProgressScope = createContext<string>(LEARN_PROGRESS_STORAGE_KEY);
export function learnProgressStorageKey(userId:string|null):string{
 return LEARN_PROGRESS_STORAGE_KEY+(userId?":user:"+userId:":guest");
}
export function useLearnProgressScope(){return useContext(LearnProgressScope)}
import {parseLearnProgressStore,parsePosition,EMPTY_TOPIC_PROGRESS,type StudyPosition,type StoredExerciseAttempt,type LearnProgressStore} from "./learn-progress-schema";
export {parseLearnProgressStore} from "./learn-progress-schema";
export type {StudyPosition,StoredExerciseAttempt,TopicLearnProgress,LearnProgressStore} from "./learn-progress-schema";
const LEARN_PROGRESS_CHANGE_EVENT = "toeic:learn-progress-changed";
const EMPTY_RAW_SNAPSHOT = "{}";
export function applyExerciseResultToStore(
  store: LearnProgressStore,
  tagCode: string,
  exerciseId: string,
  attempt: StoredExerciseAttempt
): LearnProgressStore {
  const prevTopic = store[tagCode] ?? EMPTY_TOPIC_PROGRESS;
  return {
    ...store,
    [tagCode]: {
      ...prevTopic,
      solved: {
        ...prevTopic.solved,
        [exerciseId]: attempt,
      },
    },
  };
}

export function clearExerciseResultFromStore(
  store: LearnProgressStore,
  tagCode: string,
  exerciseId: string
): LearnProgressStore {
  const prevTopic = store[tagCode];
  if (!prevTopic || !(exerciseId in prevTopic.solved)) {
    return store;
  }
  const nextSolved = { ...prevTopic.solved };
  delete nextSolved[exerciseId];
  return {
    ...store,
    [tagCode]: {
      ...prevTopic,
      solved: nextSolved,
    },
  };
}

export function setTopicRecallModeInStore(
  store: LearnProgressStore,
  tagCode: string,
  recallMode: boolean
): LearnProgressStore {
  const prevTopic = store[tagCode] ?? EMPTY_TOPIC_PROGRESS;
  return {
    ...store,
    [tagCode]: {
      ...prevTopic,
      recallMode,
    },
  };
}

export function resetTopicProgressInStore(
  store: LearnProgressStore,
  tagCode: string
): LearnProgressStore {
  const prevTopic = store[tagCode];
  if (!prevTopic) return store;
  return {
    ...store,
    [tagCode]: {
      ...prevTopic,
      solved: {},
      review: undefined,
      confirmedModules: undefined,
      position: undefined,
    },
  };
}

function readRawSnapshot(key=LEARN_PROGRESS_STORAGE_KEY): string {
  if (typeof window === "undefined") return EMPTY_RAW_SNAPSHOT;
  try {
    return window.localStorage.getItem(key) || EMPTY_RAW_SNAPSHOT;
  } catch {
    return EMPTY_RAW_SNAPSHOT;
  }
}

function writeStore(nextStore: LearnProgressStore,key=LEARN_PROGRESS_STORAGE_KEY): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify(nextStore)
    );
    window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGE_EVENT));
  } catch {
    // Bỏ qua an toàn nếu trình duyệt chặn storage (private mode / quota exceeded)
  }
}

function subscribeToLearnProgress(onStoreChange: () => void,key=LEARN_PROGRESS_STORAGE_KEY): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === key) {
      onStoreChange();
    }
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(LEARN_PROGRESS_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LEARN_PROGRESS_CHANGE_EVENT, onStoreChange);
  };
}

function getServerSnapshot(): string {
  return EMPTY_RAW_SNAPSHOT;
}

/**
 * Đọc toàn bộ tiến độ tự luyện lý thuyết (chỉ lưu localStorage phía client,
 * tách biệt hoàn toàn với bảng attempts và Mastery trên DB).
 */
export function useAllLearnProgress(): LearnProgressStore {
  const key=useLearnProgressScope();
  const subscribe=useCallback((fn:()=>void)=>subscribeToLearnProgress(fn,key),[key]);
  const snapshot=useCallback(()=>readRawSnapshot(key),[key]);
  const raw = useSyncExternalStore(
    subscribe,
    snapshot,
    getServerSnapshot
  );
  return useMemo(() => parseLearnProgressStore(raw), [raw]);
}

/**
 * Hook quản lý tiến độ và chế độ Ẩn dịch cho một chủ điểm cụ thể.
 */
export function useLearnTopicProgress(tagCode: string) {
  const key=useLearnProgressScope();
  const store = useAllLearnProgress();
  const topicProgress = store[tagCode] ?? EMPTY_TOPIC_PROGRESS;

  const recordExerciseResult = useCallback(
    (exerciseId: string, attempt: StoredExerciseAttempt) => {
      const current = parseLearnProgressStore(readRawSnapshot(key));
      writeStore(
        applyExerciseResultToStore(current, tagCode, exerciseId, attempt),key
      );
    },
    [tagCode,key]
  );

  const clearExerciseResult = useCallback(
    (exerciseId: string) => {
      const current = parseLearnProgressStore(readRawSnapshot(key));
      writeStore(clearExerciseResultFromStore(current, tagCode, exerciseId),key);
    },
    [tagCode,key]
  );

  const setRecallMode = useCallback(
    (enabled: boolean) => {
      const current = parseLearnProgressStore(readRawSnapshot(key));
      writeStore(setTopicRecallModeInStore(current, tagCode, enabled),key);
    },
    [tagCode,key]
  );

  const resetProgress = useCallback(() => {
    const current = parseLearnProgressStore(readRawSnapshot(key));
    writeStore(resetTopicProgressInStore(current, tagCode),key);
  }, [tagCode,key]);

  const confirmModule = useCallback((module:string)=>{
    const current=parseLearnProgressStore(readRawSnapshot(key));
    writeStore(confirmModuleInStore(current,tagCode,module),key);
  },[tagCode,key]);
  const savePosition=useCallback((position:StudyPosition)=>{
    const current=parseLearnProgressStore(readRawSnapshot(key));
    const next=savePositionInStore(current,tagCode,position);
    if(next!==current)writeStore(next,key);
  },[tagCode,key]);
  return {
    position:topicProgress.position,
    savePosition,
    confirmedModules:topicProgress.confirmedModules,
    confirmModule,
    solved: topicProgress.solved,
    recallMode: topicProgress.recallMode,
    recordExerciseResult,
    clearExerciseResult,
    setRecallMode,
    resetProgress,
  };
}

export function applyReviewResult(store:LearnProgressStore,key:ReviewKey,outcome:ReviewOutcome,now:number,variant:ReviewVariant,wrong:number|null):LearnProgressStore{
 const tag=REVIEW_TOPICS[key],topic=store[tag]??EMPTY_TOPIC_PROGRESS;
 return {...store,[tag]:{...topic,review:{...topic.review,[key]:advanceReview(topic.review?.[key],outcome,now,variant,wrong)}}};
}
export function useRecordReviewResult(){
 const scope=useLearnProgressScope();
 return useCallback((key:ReviewKey,outcome:ReviewOutcome,variant:ReviewVariant,wrong:number|null)=>{
  writeStore(applyReviewResult(parseLearnProgressStore(readRawSnapshot(scope)),key,outcome,Date.now(),variant,wrong),scope);
 },[scope]);
}
export function useReviewRecord(key:ReviewKey){
 const store=useAllLearnProgress();
 return store[REVIEW_TOPICS[key]]?.review?.[key];
}

export function confirmModuleInStore(store:LearnProgressStore,tagCode:string,key:string):LearnProgressStore{
 if(!/^part-\d+$/.test(key))return store;
 const topic=store[tagCode]??EMPTY_TOPIC_PROGRESS;
 return {...store,[tagCode]:{...topic,confirmedModules:{...topic.confirmedModules,[key]:true}}};
}

export function savePositionInStore(store:LearnProgressStore,tag:string,position:StudyPosition):LearnProgressStore{
 const value=parsePosition(position);if(!value)return store;
 const topic=store[tag]??EMPTY_TOPIC_PROGRESS;
 if(topic.position?.part===value.part&&topic.position.step===value.step)return store;
 return {...store,[tag]:{...topic,position:value}};
}
export function useLegacyProgressImport(){
 const scope=useLearnProgressScope();
 const current=useAllLearnProgress();
 const raw=useSyncExternalStore(subscribeToLearnProgress,readRawSnapshot,getServerSnapshot);
 const available=scope.includes(":user:")&&Object.keys(current).length===0&&Object.keys(parseLearnProgressStore(raw)).length>0;
 const importLegacy=()=>{
  if(!scope.includes(":user:")||Object.keys(parseLearnProgressStore(readRawSnapshot(scope))).length)return false;
  const previous=parseLearnProgressStore(readRawSnapshot());
  if(!Object.keys(previous).length)return false;
  try {
   const serialized=JSON.stringify(previous);
   window.localStorage.setItem(scope,serialized);
   if(window.localStorage.getItem(scope)!==serialized)return false;
   window.localStorage.removeItem(LEARN_PROGRESS_STORAGE_KEY);
   window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGE_EVENT));
   return true;
  }catch{return false;}
 };
 return {available,importLegacy};
}

export function readScopedProgress(scope:string){return parseLearnProgressStore(readRawSnapshot(scope));}
export function replaceScopedProgress(scope:string,expected:string,next:LearnProgressStore):boolean{
 if(typeof window==="undefined")return false;
 try{if(JSON.stringify(readScopedProgress(scope))!==expected)return false;const data=JSON.stringify(next);window.localStorage.setItem(scope,data);if(window.localStorage.getItem(scope)!==data)return false;window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGE_EVENT));return true;}catch{return false;}
}

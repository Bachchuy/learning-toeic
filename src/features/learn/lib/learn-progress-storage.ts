"use client";

import { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";
import {advanceReview,REVIEW_TOPICS,type ReviewKey,type ReviewOutcome,type ReviewVariant} from "./adaptive-review";

export const LEARN_PROGRESS_STORAGE_KEY = "toeic_learn_progress_v1";
export const LearnProgressScope = createContext<string>(LEARN_PROGRESS_STORAGE_KEY);
export function learnProgressStorageKey(userId:string|null):string{
 return LEARN_PROGRESS_STORAGE_KEY+(userId?":user:"+userId:":guest");
}
export function useLearnProgressScope(){return useContext(LearnProgressScope)}
import {parseLearnProgressStore,parseIntactProgress,hasStudyProgress,parsePosition,EMPTY_TOPIC_PROGRESS,type StudyPosition,type StoredExerciseAttempt,type LearnProgressStore} from "./learn-progress-schema";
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

export type ProgressRead =
  | { ok: true; raw: string | null; snapshot: LearnProgressStore }
  | { ok: false; reason: "unavailable" | "invalid" };

export function inspectScopedProgress(scope: string): ProgressRead {
  try {
    const raw = window.localStorage.getItem(scope);
    if (raw === null) return { ok: true, raw, snapshot: {} };
    const snapshot = parseIntactProgress(raw);
    return snapshot ? { ok: true, raw, snapshot } : { ok: false, reason: "invalid" };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

// Keep UI fallback reads separate from every read-modify-write operation.
export function updateScopedProgress(scope: string, update: (store: LearnProgressStore) => LearnProgressStore): boolean {
  const current = inspectScopedProgress(scope);
  if (!current.ok) return false;
  const next = update(current.snapshot);
  if (next === current.snapshot) return true;
  return writeIfUnchanged(scope, current.raw, JSON.stringify(next));
}

function writeIfUnchanged(key: string, expected: string | null, data: string): boolean {
  try {
    const storage = window.localStorage;
    if (storage.getItem(key) !== expected) return false;
    storage.setItem(key, data);
    if (storage.getItem(key) !== data) return false;
    window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGE_EVENT));
    return true;
  } catch {
    return false;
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
      updateScopedProgress(key, current => applyExerciseResultToStore(current, tagCode, exerciseId, attempt));
    },
    [tagCode,key]
  );

  const clearExerciseResult = useCallback(
    (exerciseId: string) => {
      updateScopedProgress(key, current => clearExerciseResultFromStore(current, tagCode, exerciseId));
    },
    [tagCode,key]
  );

  const setRecallMode = useCallback(
    (enabled: boolean) => {
      updateScopedProgress(key, current => setTopicRecallModeInStore(current, tagCode, enabled));
    },
    [tagCode,key]
  );

  const resetProgress = useCallback(() => {
    updateScopedProgress(key, current => resetTopicProgressInStore(current, tagCode));
  }, [tagCode,key]);

  const confirmModule = useCallback((module:string)=>{
    updateScopedProgress(key, current => confirmModuleInStore(current,tagCode,module));
  },[tagCode,key]);
  const savePosition=useCallback((position:StudyPosition)=>{
    updateScopedProgress(key, current => savePositionInStore(current,tagCode,position));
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
  updateScopedProgress(scope, current => applyReviewResult(current,key,outcome,Date.now(),variant,wrong));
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
  const target=inspectScopedProgress(scope);
  const previous=inspectScopedProgress(LEARN_PROGRESS_STORAGE_KEY);
  if(!scope.includes(":user:")||!target.ok||Object.keys(target.snapshot).length)return false;
  if(!previous.ok||!Object.keys(previous.snapshot).length)return false;
  try {
   if(!writeIfUnchanged(scope,target.raw,JSON.stringify(previous.snapshot)))return false;
   if(window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY)!==previous.raw)return false;
   window.localStorage.removeItem(LEARN_PROGRESS_STORAGE_KEY);
   window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGE_EVENT));
   return true;
  }catch{return false;}
 };
 return {available,importLegacy};
}

// One account-scoped recovery copy, never uploaded automatically. A failed
// checkpoint (e.g. quota exceeded) must stop the subsequent replacement.
export function readRecovery(scope: string) {
  const backup = inspectScopedProgress(scope + ":recovery");
  return backup.ok && hasStudyProgress(backup.snapshot) ? backup : null;
}

export function keepRecovery(scope: string, snapshot: LearnProgressStore): boolean {
  if (!hasStudyProgress(snapshot)) return true;
  const raw = JSON.stringify(snapshot);
  if (!parseIntactProgress(raw)) return false;
  try {
    const key = scope + ":recovery";
    window.localStorage.setItem(key, raw);
    return window.localStorage.getItem(key) === raw;
  } catch {
    return false;
  }
}

export function replaceScopedProgress(scope: string, expected: string | null, next: LearnProgressStore): boolean {
  const current = inspectScopedProgress(scope);
  const data = JSON.stringify(next);
  const validated = parseIntactProgress(data);
  if (!current.ok || current.raw !== expected || !validated || !hasStudyProgress(validated)) return false;
  if (current.raw === data) return true;
  const backup = readRecovery(scope);
  if (!keepRecovery(scope, current.snapshot)) return false;
  if (writeIfUnchanged(scope, expected, data)) return true;
  // If an undo failed, keep its original checkpoint available for another try.
  if (backup?.raw === data) keepRecovery(scope, backup.snapshot);
  return false;
}

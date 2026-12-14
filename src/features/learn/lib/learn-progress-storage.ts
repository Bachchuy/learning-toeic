"use client";

import { createContext, useContext, useCallback, useMemo, useSyncExternalStore } from "react";
import {advanceReview,REVIEW_TOPICS,type ReviewKey,type ReviewOutcome,type ReviewVariant} from "./adaptive-review";

import {
  LEARN_PROGRESS_STORAGE_KEY, LEARN_PROGRESS_CHANGE_EVENT, importLegacyProgress,
} from "./learn-progress-writes";
import {getProgressDraft, queueProgress, subscribeProgressDraft} from "./learn-progress-queue";
import {
  parseLearnProgressStore, parsePosition, EMPTY_TOPIC_PROGRESS,
  type StudyPosition, type StoredExerciseAttempt, type LearnProgressStore,
} from "./learn-progress-schema";
export {
  LEARN_PROGRESS_STORAGE_KEY, learnProgressStorageKey, inspectScopedProgress,
  keepRecovery, readRecovery, replaceScopedProgress, updateScopedProgress,
  type ProgressRead, type ProgressWriteResult,
} from "./learn-progress-writes";
export {getProgressDraft, retryProgress} from "./learn-progress-queue";
export const LearnProgressScope = createContext<string>(LEARN_PROGRESS_STORAGE_KEY);
export function useLearnProgressScope(){return useContext(LearnProgressScope)}
export {parseLearnProgressStore} from "./learn-progress-schema";
export type {StudyPosition,StoredExerciseAttempt,TopicLearnProgress,LearnProgressStore} from "./learn-progress-schema";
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

export function useProgressDraft() {
  const scope = useLearnProgressScope();
  return useSyncExternalStore(
    subscribeProgressDraft,
    () => getProgressDraft(scope),
    () => null
  );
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
  const draft = useProgressDraft();
  return useMemo(() => draft?.preview ?? parseLearnProgressStore(raw), [draft, raw]);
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
      queueProgress(key, current => applyExerciseResultToStore(current, tagCode, exerciseId, attempt));
    },
    [tagCode,key]
  );

  const clearExerciseResult = useCallback(
    (exerciseId: string) => {
      queueProgress(key, current => clearExerciseResultFromStore(current, tagCode, exerciseId));
    },
    [tagCode,key]
  );

  const setRecallMode = useCallback(
    (enabled: boolean) => {
      queueProgress(key, current => setTopicRecallModeInStore(current, tagCode, enabled));
    },
    [tagCode,key]
  );

  const resetProgress = useCallback(() => {
    queueProgress(key, current => resetTopicProgressInStore(current, tagCode));
  }, [tagCode,key]);

  const confirmModule = useCallback((module:string)=>{
    queueProgress(key, current => confirmModuleInStore(current,tagCode,module));
  },[tagCode,key]);
  const savePosition=useCallback((position:StudyPosition)=>{
    queueProgress(key, current => savePositionInStore(current,tagCode,position), tagCode);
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
  const answeredAt = Date.now();
  queueProgress(scope, current => applyReviewResult(current,key,outcome,answeredAt,variant,wrong));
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
 const draft = useProgressDraft();
 const importLegacy = async () => {
   const result = await importLegacyProgress(scope, () => !getProgressDraft(scope));
   return result.ok;
 };
 return {available: available && !draft, importLegacy};
}

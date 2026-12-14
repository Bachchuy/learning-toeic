import {isReviewKey,parseReviewRecord,REVIEW_TOPICS,type ReviewKey,type ReviewRecord} from "./adaptive-review";
export type StudyPosition={part:number;step:string};
export function parsePosition(value:unknown):StudyPosition|undefined{
 if(!value||typeof value!=="object")return;
 const v=value as StudyPosition;
 if(Number.isInteger(v.part)&&v.part>=0&&v.part<100&&typeof v.step==="string"&&/^[a-zA-Z0-9_-]{1,160}$/.test(v.step))return {part:v.part,step:v.step};
}
const EMPTY_RAW_SNAPSHOT = "{}";

export interface StoredExerciseAttempt {
  isCorrect: boolean;
  selectedIndex?: number;
  typedAnswer?: string;
}

export interface TopicLearnProgress {
  solved: Record<string, StoredExerciseAttempt>;
  recallMode: boolean;
  position?: StudyPosition;
  confirmedModules?: Record<string,true>;
  review?: Partial<Record<ReviewKey,ReviewRecord>>;
}

export type LearnProgressStore = Record<string, TopicLearnProgress>;

export const EMPTY_TOPIC_PROGRESS: TopicLearnProgress = {
  solved: {},
  recallMode: false,
};

function isValidAttempt(value: unknown): value is StoredExerciseAttempt {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (typeof record.isCorrect !== "boolean") return false;

  const hasValidMcq =
    typeof record.selectedIndex === "number" &&
    Number.isInteger(record.selectedIndex) &&
    record.selectedIndex >= 0 &&
    record.selectedIndex <= 3;

  const hasValidTyped =
    typeof record.typedAnswer === "string" &&
    record.typedAnswer.trim().length > 0;

  return hasValidMcq || hasValidTyped;
}

/**
 * Giải mã chuỗi JSON từ localStorage thành LearnProgressStore an toàn.
 * Không bao giờ ném lỗi ngay cả khi dữ liệu trình duyệt bị hỏng hoặc sai schema.
 */
export function parseLearnProgressStore(raw: string): LearnProgressStore {
  if (!raw || raw === EMPTY_RAW_SNAPSHOT) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const result: LearnProgressStore = {};
    for (const [tagCode, entry] of Object.entries(
      parsed as Record<string, unknown>
    )) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        continue;
      }
      if(['__proto__','constructor','prototype'].includes(tagCode))continue;
      const entryObj = entry as Record<string, unknown>;
      const solved: Record<string, StoredExerciseAttempt> = {};
      if (
        entryObj.solved &&
        typeof entryObj.solved === "object" &&
        !Array.isArray(entryObj.solved)
      ) {
        for (const [exId, attempt] of Object.entries(
          entryObj.solved as Record<string, unknown>
        )) {
          if (!['__proto__','constructor','prototype'].includes(exId)&&isValidAttempt(attempt)) {
            solved[exId] = attempt;
          }
        }
      }
      const review:Partial<Record<ReviewKey,ReviewRecord>>={};
      if(entryObj.review&&typeof entryObj.review==="object"&&!Array.isArray(entryObj.review))for(const [key,value] of Object.entries(entryObj.review)){if(isReviewKey(key)&&REVIEW_TOPICS[key]===tagCode){const record=parseReviewRecord(value);if(record)review[key]=record;}}
      const confirmedModules:Record<string,true>={};
      if(entryObj.confirmedModules&&typeof entryObj.confirmedModules==='object'&&!Array.isArray(entryObj.confirmedModules))for(const [key,value] of Object.entries(entryObj.confirmedModules)){if(/^part-\d+$/.test(key)&&value===true)confirmedModules[key]=true;}
      const position=parsePosition(entryObj.position);
      result[tagCode] = {
        solved,
        ...(position?{position}:{}),
        recallMode: Boolean(entryObj.recallMode),
        ...(Object.keys(confirmedModules).length?{confirmedModules}:{}),
        ...(Object.keys(review).length?{review}:{}),
      };
    }
    return result;
  } catch {
    return {};
  }
}

// localStorage and Postgres JSONB may order fields differently. A lossy parse
// is fine for displaying a damaged snapshot, never for replacing another copy.
function sameFields(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object" ||
      Array.isArray(a) || Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length &&
    Object.entries(a).every(([key, value]) =>
      Object.hasOwn(b, key) && sameFields(value, (b as Record<string, unknown>)[key])
    );
}

export function parseIntactProgress(raw: string): LearnProgressStore | null {
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    for (const topic of Object.values(value)) {
      if (!topic || typeof topic !== "object" || Array.isArray(topic)) return null;
      // Older snapshots may omit the recall preference or empty solved map.
      if (!Object.hasOwn(topic, "recallMode") && !Object.hasOwn(topic, "solved")) return null;
      if (!Object.hasOwn(topic, "recallMode")) topic.recallMode = false;
      if (!Object.hasOwn(topic, "solved")) topic.solved = {};
    }
    const parsed = parseLearnProgressStore(raw);
    for (const topic of Object.values(parsed)) {
      for (const attempt of Object.values(topic.solved)) {
        if (Object.keys(attempt).length !== 2 ||
            Object.hasOwn(attempt, "selectedIndex") === Object.hasOwn(attempt, "typedAnswer")) return null;
      }
    }
    return sameFields(value, parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function hasStudyProgress(store: LearnProgressStore): boolean {
  return Object.values(store).some(topic =>
    Object.keys(topic.solved).length > 0 || !!topic.position ||
    !!topic.confirmedModules || !!topic.review
  );
}

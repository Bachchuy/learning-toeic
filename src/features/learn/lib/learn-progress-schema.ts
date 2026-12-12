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

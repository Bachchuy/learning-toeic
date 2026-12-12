// Deterministic, conservative practice scheduling; not a proficiency estimator.
export const REVIEW_TOPICS={
 tense:"tenses",word:"word_form",subject:"subject_verb",conjunction:"conjunctions_prepositions",time:"conjunctions_prepositions",gerund:"gerund_infinitive",modal:"modals",comparison:"comparisons",conditional:"conditionals",relative:"relative_clauses",inversion:"inversion",collocation:"collocations",parallel:"parallel_structure",pronoun:"nouns_pronouns",adjective:"adjectives_adverbs","voice-simple":"passive_voice","voice-aspect":"passive_voice","voice-modal":"passive_voice","participle-active":"participles","participle-passive":"participles"
} as const;
export type ReviewKey=keyof typeof REVIEW_TOPICS;
export const REVIEW_LABELS:Record<ReviewKey,string>={tense:"Hiện tại đơn",word:"Chọn từ loại",subject:"Chủ ngữ trung tâm",conjunction:"Liên từ và giới từ",time:"Hạn chót và thời lượng",gerund:"To + V và V-ing",modal:"Bắt buộc và tùy chọn",comparison:"So sánh bằng",conditional:"Điều kiện có thể xảy ra",relative:"Đại từ quan hệ",inversion:"Đảo ngữ",collocation:"Cụm từ với deadline",parallel:"Cấu trúc song hành",pronoun:"Sở hữu",adjective:"Hard và hardly","voice-simple":"Bị động thì đơn","voice-aspect":"Bị động tiếp diễn","voice-modal":"Bị động với modal","participle-active":"Phân từ chủ động","participle-passive":"Phân từ bị động"};
export type ReviewVariant=0|1|2|3;
export const REVIEW_VARIANTS:readonly ReviewVariant[]=[0,1,2,3];
export const REVIEW_DIFFICULTY=["Cơ bản","Cơ bản","Củng cố","Vận dụng"] as const;
export function isReviewVariant(value:unknown):value is ReviewVariant{return value===0||value===1||value===2||value===3}
export type ReviewRecord={level:number;dueAt:number;lastAt:number;lastWrong:number|null;lastVariant:ReviewVariant;attempts:number};
export type ReviewOutcome="wrong"|"assisted"|"independent";
const DAY=86400000;
export const REVIEW_INTERVALS=[1,3,7,14,30] as const;
export function isReviewKey(key:string):key is ReviewKey{return Object.hasOwn(REVIEW_TOPICS,key)}
export function parseReviewRecord(value:unknown):ReviewRecord|undefined{
 if(!value||typeof value!=="object")return;
 const v=value as ReviewRecord;
 if(!Number.isInteger(v.level)||v.level<0||v.level>5||!Number.isFinite(v.dueAt)||v.dueAt<0||!Number.isFinite(v.lastAt)||v.lastAt<0||!Number.isInteger(v.attempts)||v.attempts<1||!isReviewVariant(v.lastVariant)||!(v.lastWrong===null||(Number.isInteger(v.lastWrong)&&v.lastWrong>=0&&v.lastWrong<=3)))return;
 return {level:v.level,dueAt:v.dueAt,lastAt:v.lastAt,attempts:v.attempts,lastWrong:v.lastWrong,lastVariant:v.lastVariant};
}
export function advanceReview(previous:ReviewRecord|undefined,outcome:ReviewOutcome,now:number,variant:ReviewVariant,wrong:number|null):ReviewRecord{
 // Repeated same-session successes cannot advance an existing interval early.
 const eligible=!previous||(now>=previous.dueAt&&previous.lastVariant!==variant);
 // Re-answering a just-missed identical question is supported practice, not independent retrieval.
 if(outcome==="independent"&&previous?.lastVariant===variant&&previous.lastWrong!==null){outcome="assisted";wrong=previous.lastWrong;}
 const level=outcome==="wrong"?0:outcome==="assisted"?1:eligible?Math.min(5,(previous?.level??0)+1):previous!.level;
 const dueAt=outcome==="wrong"?now:outcome==="independent"&&!eligible?previous!.dueAt:now+REVIEW_INTERVALS[Math.max(0,level-1)]*DAY;
 return {level,dueAt,lastAt:now,lastVariant:variant,lastWrong:outcome==="wrong"?wrong:outcome==="assisted"?wrong:null,attempts:(previous?.attempts??0)+1};
}
// Contrasts explicitly covered by the four authored items. Never infer a learner's thoughts.
const FOCUS_GROUPS:Partial<Record<ReviewKey,readonly [string,string,string,string]>>={
 conjunction:["concession-noun","concession-noun","concession-clause","cause-noun"],
 time:["deadline","deadline","end-of-state","deadline"],
 gerund:["remember-task","remember-task","remember-memory","remember-memory"],
 modal:["optional","optional","prohibition","optional"],
 collocation:["extend","extend","meet","miss"],
 "voice-aspect":["ongoing","ongoing","completed","ongoing"],
};
export function nextVariant(record?:ReviewRecord,key?:ReviewKey):ReviewVariant{
 if(!record)return 0;
 const last=record.lastVariant;
 const other=REVIEW_VARIANTS.filter(v=>v!==last);
 // Following an error, prefer a new question on the same contrast when one exists.
 if(record.lastWrong!==null&&key){
  const groups=FOCUS_GROUPS[key];
  if(groups){const matching=other.filter(v=>groups[v]===groups[last]);if(matching.length)return matching[0];}
 }
 if(record.level<2)return last===0?1:0;
 const preferred:ReviewVariant=record.level>=3?3:2;
 return preferred===last?(preferred===3?2:1):preferred;
}
export function compareReviewPriority(a:ReviewRecord,b:ReviewRecord){
 return Number(a.level!==0)-Number(b.level!==0)||a.dueAt-b.dueAt||a.level-b.level;
}

"use client";
import {useState} from "react";
import {getReviewItem,REVIEW_HINTS} from "../lib/review-bank";
import {isReviewKey,nextVariant,REVIEW_LABELS,REVIEW_DIFFICULTY,type ReviewKey,type ReviewVariant} from "../lib/adaptive-review";
import {useRecordReviewResult,useReviewRecord,useProgressDraft} from "../lib/learn-progress-storage";

export function DiscoveryTransfer({activityKey,reviewMode=false}:{activityKey:string;reviewMode?:boolean}){
 if(!isReviewKey(activityKey))return null;
 return <Transfer key={activityKey} activityKey={activityKey} reviewMode={reviewMode}/>;
}
function Transfer({activityKey,reviewMode}:{activityKey:ReviewKey;reviewMode:boolean}){
 const record=useReviewRecord(activityKey);
 const draft=useProgressDraft();
 const recordReviewResult=useRecordReviewResult();
 const [variant,setVariant]=useState<ReviewVariant>(()=>reviewMode?nextVariant(record,activityKey):0);
 const [prior]=useState(()=>record);
 const [choice,setChoice]=useState<number|null>(null);
 const [reveal,setReveal]=useState(false),[hadError,setHadError]=useState(false),[hint,setHint]=useState(false);
 const [seen,setSeen]=useState<ReviewVariant[]>([]);
 const [round,setRound]=useState(0);
 const [wrongIndex,setWrongIndex]=useState<number|null>(null);
 const [resultNote,setResultNote]=useState("");
 const q=getReviewItem(activityKey,variant);
 const correct=choice===q.correct;
 const complete=correct||reveal;
 const btn="min-h-11 rounded-lg border border-border-input bg-white px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary";
 function answer(i:number){
  if(complete)return;
  setChoice(i);
  if(i!==q.correct){setHadError(true);setWrongIndex(i);recordReviewResult(activityKey,"wrong",variant,i);}
  else {
   const assisted=hadError||hint||(record?.lastVariant===variant&&record.lastWrong!==null);
   const repeated=seen.includes(variant)&&!hadError;
   if(!repeated)recordReviewResult(activityKey,assisted?"assisted":"independent",variant,wrongIndex??(record?.lastVariant===variant?record.lastWrong:null));
   setResultNote(repeated?"Ôn lại cùng câu, không thay đổi lịch ôn.":assisted?"Đúng sau hỗ trợ · ôn lại sau một ngày.":record?.lastVariant===variant?"Đúng · cần câu khác để tăng mức ôn.":"Đúng độc lập · lịch ôn được tính theo thời điểm đến hạn.");
   setSeen(old=>old.includes(variant)?old:[...old,variant]);
  }
 }
 function reset(change:boolean){
  if(change)setVariant(v=>{const preferred=nextVariant(record,activityKey);return preferred!==v&&!seen.includes(preferred)?preferred:([0,1,2,3] as const).find(n=>n!==v&&!seen.includes(n))??(preferred!==v?preferred:([0,1,2,3] as const).find(n=>n!==v)!);});
  setChoice(null);setReveal(false);setHadError(false);setHint(!change);setWrongIndex(null);setResultNote("");setRound(n=>n+1);
 }
 return <details open={reviewMode||undefined} data-discovery-transfer={activityKey} className="rounded-xl border border-border-default bg-white px-3">
  <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">{reviewMode?"Ôn lại · "+REVIEW_LABELS[activityKey]:"Vận dụng vào câu mới"}</summary>
  <div className="space-y-3 pb-3">
   {reviewMode&&prior?.lastWrong!==null&&prior?.lastWrong!==undefined&&<details key={"prior-"+round} onToggle={e=>{if(e.currentTarget.open&&!complete)setHint(true)}} className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Xem lại lỗi lần trước (nếu cần)</summary><div className="space-y-1 pb-3 text-sm"><p>Phương án đã chọn: <strong lang="en">{getReviewItem(activityKey,prior.lastVariant).choices[prior.lastWrong]}</strong></p><p>{getReviewItem(activityKey,prior.lastVariant).reasons[prior.lastWrong]}</p></div></details>}
   <p data-review-variant={variant} className="text-xs font-semibold text-text-secondary">{REVIEW_DIFFICULTY[variant]}{reviewMode?" · "+REVIEW_LABELS[activityKey]:""}</p>
   <p className="text-sm text-text-secondary">{q.context}</p>
   <p lang="en" className="break-words rounded-lg bg-bg-page p-3 text-lg font-semibold leading-relaxed">{q.stem.replace("___",complete?q.choices[q.correct]:"___")}</p>
   <div role="group" aria-label="Chọn đáp án vận dụng" className="grid gap-2 sm:grid-cols-2">{q.choices.map((opt,i)=><button key={opt} type="button" lang="en" aria-pressed={i===choice} disabled={complete} onClick={()=>answer(i)} className={btn+" text-left "+(complete&&i===q.correct?"!border-[#047857] !bg-[#ECFDF5] text-[#047857]":i===choice?"!border-[#B91C1C] !bg-[#FEF2F2] text-[#B91C1C]":"")}>{String.fromCharCode(65+i)}. {opt}</button>)}</div>
   {choice!==null&&<div role="status" className="space-y-1 border-l-2 border-primary pl-3 text-sm leading-relaxed"><p className="font-semibold">{reveal?"Đáp án mẫu":correct?"Chính xác!":"Chưa phù hợp. Thử lại nhé."}</p><p>{q.reasons[reveal?q.correct:choice]}</p></div>}
   {!complete&&<details key={"hint-"+round} className="rounded-lg border border-border-default px-3" onToggle={e=>{if(e.currentTarget.open)setHint(true)}}><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Gợi ý cách suy luận</summary><p className="pb-3 text-sm">{REVIEW_HINTS[activityKey]}</p></details>}
   {choice!==null&&!complete&&<button type="button" className={btn} onClick={()=>{setReveal(true);setSeen(old=>old.includes(variant)?old:[...old,variant]);recordReviewResult(activityKey,"assisted",variant,choice)}}>Xem đáp án</button>}
   {complete&&<><details className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Vì sao các phương án khác không phù hợp?</summary><div className="space-y-2 pb-3">{q.choices.map((opt,i)=>i===q.correct?null:<p key={opt} className="text-sm leading-relaxed"><strong lang="en">{opt}</strong> — {q.reasons[i]}</p>)}</div></details>{(reveal||resultNote)&&<p className="text-xs text-text-secondary">{draft?"Lịch ôn tạm thời, chưa xác nhận lưu.":reveal?"Đã xem đáp án · ôn lại sau một ngày.":resultNote}</p>}<p className="text-xs text-text-secondary">{record&&!draft?"Lịch ôn kế tiếp: "+new Date(record.dueAt).toLocaleDateString("vi-VN"):null}</p><div className="flex flex-wrap gap-2"><button type="button" className={btn} onClick={()=>reset(false)}>Làm lại câu vận dụng</button><button type="button" className={btn} onClick={()=>reset(true)}>Thử câu tương tự</button></div></>}
   <p className="text-xs text-text-secondary">Bài vận dụng bổ trợ · Không tính điểm.</p>
  </div>
 </details>;
}

"use client";
import {useState,useEffect} from "react";
import {useAllLearnProgress} from "../lib/learn-progress-storage";
import {REVIEW_TOPICS,REVIEW_LABELS,compareReviewPriority,type ReviewKey} from "../lib/adaptive-review";
import {DiscoveryTransfer} from "./discovery-transfer";

export function AdaptiveReviewPanel(){
 const store=useAllLearnProgress();
 const [now,setNow]=useState(0),[selected,setSelected]=useState<ReviewKey|null>(null);
 useEffect(()=>{const refresh=()=>setNow(Date.now());refresh();window.addEventListener("focus",refresh);const timer=window.setInterval(refresh,60000);return()=>{window.removeEventListener("focus",refresh);window.clearInterval(timer)}},[]);
 const entries=(Object.keys(REVIEW_TOPICS) as ReviewKey[]).flatMap(key=>{const record=store[REVIEW_TOPICS[key]]?.review?.[key];return record?[{key,record}]:[]}).sort((a,b)=>a.record.dueAt-b.record.dueAt);
 const effectiveNow=Math.max(now,...entries.map(e=>e.record.lastAt));
 const due=entries.filter(e=>e.record.dueAt<=effectiveNow).sort((a,b)=>compareReviewPriority(a.record,b.record));
 if(!entries.length||!now)return null;
 const button="min-h-11 rounded-lg border border-border-input bg-white px-3 py-2 text-sm font-semibold text-primary focus-visible:outline-2 focus-visible:outline-primary";
 return <section data-adaptive-review className="space-y-3 rounded-xl border border-border-default bg-white p-3 sm:p-4" aria-label="Ôn tập cá nhân">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">Ôn tập cá nhân</h2><p className="text-sm text-text-secondary">{due.length?due.length+" kỹ năng cần ôn ngay":"Chưa có kỹ năng đến hạn"}</p></div>{!selected&&due.length>0&&<button type="button" className={button} onClick={()=>setSelected(due[0].key)}>Ôn ngay</button>}{selected&&<button type="button" className={button} onClick={()=>setSelected(null)}>Đóng bài ôn</button>}</div>
  {selected&&<DiscoveryTransfer key={selected} activityKey={selected} reviewMode/>}
  <details className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Lịch ôn của tôi · {entries.length} kỹ năng</summary><div className="space-y-2 pb-3">{entries.map(({key,record})=><div key={key} className="flex flex-wrap items-center justify-between gap-2 border-t border-border-default pt-2"><div><p className="text-sm font-semibold">{REVIEW_LABELS[key]}</p><p className="text-xs text-text-secondary">{record.dueAt<=effectiveNow?"Đến hạn":new Date(record.dueAt).toLocaleDateString("vi-VN")}</p></div>{record.dueAt<=effectiveNow&&<button type="button" className={button} onClick={()=>setSelected(key)}>Ôn {REVIEW_LABELS[key]}</button>}</div>)}</div></details>
  <p className="text-xs text-text-secondary">Lịch gợi ý theo kết quả vận dụng, lưu trên thiết bị; không phải điểm thành thạo TOEIC.</p>
 </section>;
}

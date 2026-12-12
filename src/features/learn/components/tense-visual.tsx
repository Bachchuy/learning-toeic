"use client";

import { useState } from "react";
import type { TenseItem } from "@/core/grammarLessons";

const groups = ["past", "present", "future"] as const;
const groupLabels = { past: "Quá khứ", present: "Hiện tại", future: "Tương lai" };
const aspects = [
  { id: "simple", label: "Đơn" },
  { id: "continuous", label: "Tiếp diễn" },
  { id: "perfect", label: "Hoàn thành" },
  { id: "perfect_continuous", label: "Hoàn thành tiếp diễn" },
] as const;
type Aspect = typeof aspects[number]["id"];

/** A representative use of each tense, not a universal time rule. */
function getAspect(tense: TenseItem): Aspect | undefined {
  return aspects.find(a => tense.id === tense.group + "_" + a.id)?.id;
}

export function TenseTimeline({ tense }: { tense: TenseItem }) {
  const aspect = getAspect(tense);
  if (!aspect) return null;
  const ref = tense.group === "past" ? 92 : tense.group === "present" ? 180 : 276;
  const ongoing = aspect === "continuous";
  const perfect = aspect === "perfect" || aspect === "perfect_continuous";
  const future=tense.group==="future";
  const caption = aspect === "simple"
    ? tense.group === "present" ? "Một cách dùng: hành động lặp lại." : "Một cách dùng: sự việc tại mốc thời gian."
    : ongoing ? "Một cách dùng: hành động đang diễn ra quanh mốc."
    : aspect === "perfect" ? "Một cách dùng: sự việc trước mốc tham chiếu."
    : "Một cách dùng: nhấn mạnh quá trình kéo dài đến mốc.";
  const start = Math.max(16, ref - 68);
  return (
    <figure className="visual-lesson-figure space-y-2 rounded-2xl border border-border-default p-3 sm:p-4">
      <figcaption className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-xs font-bold uppercase tracking-wide studio-accent">Hình dung thời gian</span>
        <span className="text-xs font-medium text-text-secondary">{tense.nameVi}</span>
      </figcaption>
      <svg viewBox="0 0 360 104" className="mx-auto block h-auto w-full max-w-[560px]" role="img" aria-label={(future?"Dự kiến. ":"")+caption + " Mốc tham chiếu: " + groupLabels[tense.group]}>
        <path d="M12 61H348l-7 -5m7 5l-7 5" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round"/>
        <path d="M180 12V69" stroke="#475569" strokeWidth="1.3" strokeDasharray="3 4"/>
        <g stroke={future?"var(--studio-accent)":undefined} strokeWidth={future?2:undefined} strokeDasharray={future?"4 3":undefined}>
        {aspect === "simple" && tense.group === "present" && [88,134,180,226,272].map(x=><circle key={x} cx={x} cy={46} r="5" fill={future?"none":"var(--studio-accent)"}/>)}
        {aspect === "simple" && tense.group !== "present" && <circle cx={ref} cy="46" r="7" fill={future?"none":"var(--studio-accent)"}/>}
        {ongoing && <rect x={ref-44} y="37" width="88" height="18" rx="9" fill={future?"none":"var(--studio-accent)"}/>}
        {aspect === "perfect" && <><circle cx={start} cy="46" r="6" fill={future?"none":"var(--studio-accent)"}/><path d={`M${start+10} 46 H${ref-7} l-6 -5 m6 5 l-6 5`} stroke="var(--studio-accent)" strokeWidth="2" strokeDasharray="4 3" fill="none"/></>}
        {aspect === "perfect_continuous" && <rect x={start} y="37" width={ref-start} height="18" rx="9" fill={future?"none":"var(--studio-accent)"}/>}
        </g>
        {(ongoing || perfect || tense.group!=="present") && <path d={`M${ref} 27V67`} stroke="#17233D" strokeWidth="2"/>}
        <text x={ref} y="18" textAnchor="middle" fontSize="10" fontWeight="700" fill="#17233D">Mốc</text>
        <g fontSize="11" fill="#475569"><text x="12" y="88">Quá khứ</text><text x="180" y="88" textAnchor="middle">Bây giờ</text><text x="348" y="88" textAnchor="end">Tương lai</text></g>
      </svg>
      <p className="text-sm font-medium text-text-primary">{future?"Dự kiến · ":""}{caption}</p>
      <p className="text-xs leading-relaxed text-text-secondary">Điểm là sự việc, thanh là quá trình, vạch đứng là mốc. Độ dài chỉ minh họa thứ tự.{future?" Nét đứt biểu thị dự kiến, chưa xác nhận.":""}</p>
    </figure>
  );
}

/** Use the existing 12 tense titles. No invented time rules or scores. */
export function TenseAtlas({ tenses }: { tenses: TenseItem[] }) {
  return (
    <details className="rounded-2xl border border-border-default bg-white p-3 sm:p-4">
      <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold studio-accent">Bản đồ 12 thì · 3 thời điểm × 4 dạng</summary>
      <div className="grid grid-cols-3 gap-1.5 pt-2 sm:gap-2">
        {groups.map(group=><div key={group} className="min-w-0 space-y-2">
          <h4 className="rounded-lg bg-[var(--studio-tint)] p-2 text-center text-xs font-bold studio-accent sm:text-sm">{groupLabels[group]}</h4>
          {aspects.map(a=>{
            const future=group==="future";
            const item=tenses.find(t=>t.group===group&&getAspect(t)===a.id);
            return item ? <div key={item.id} className="flex min-h-24 flex-col justify-between gap-2 rounded-lg border border-border-default bg-bg-page p-2 sm:p-3">
              <span className="break-words text-xs font-semibold text-text-primary sm:text-sm">{item.nameVi}</span>
              <svg aria-hidden="true" stroke={future?"var(--studio-accent)":undefined} strokeDasharray={future?"3 2":undefined} strokeWidth={future?2:undefined} viewBox="0 0 100 28" className="h-6 w-full max-w-[120px]"><path d="M5 22 H95" stroke="#475569" strokeWidth="1"/><path d="M60 3 V25" stroke="#17233D" strokeWidth="1.5"/>{a.id==="simple"?<circle cx="60" cy="13" r="5" fill={future?"none":"var(--studio-accent)"}/>:a.id==="continuous"?<rect x="40" y="8" width="40" height="10" rx="5" fill={future?"none":"var(--studio-accent)"}/>:a.id==="perfect"?<><circle cx="17" cy="13" r="4" fill={future?"none":"var(--studio-accent)"}/><path d="M23 13 H55 l-4 -3 m4 3 l-4 3" fill="none" stroke="var(--studio-accent)" strokeDasharray="3 2" strokeWidth="2"/></>:<rect x="10" y="8" width="50" height="10" rx="5" fill={future?"none":"var(--studio-accent)"}/>}</svg>
            </div>:null;
          })}
        </div>)}
      </div>
      <p className="mt-3 text-xs text-text-secondary">Các ô phân nhóm kiến thức, không phải kết quả thành thạo.</p>
    </details>
  );
}

export function ConceptFocus({ labels, children, allLabel = "Xem tất cả khái niệm", unit = "ý", compact = false }: {
  labels: string[];
  children: React.ReactNode[];
  allLabel?: string;
  unit?: string;
  compact?: boolean;
}) {
  const [index,setIndex]=useState(0);
  const [all,setAll]=useState(false);
  if (!labels.length) return null;
  if (labels.length===1) return <>{children[0]}</>;
  const selected=Math.min(index,labels.length-1);
  return <div className={compact?"space-y-2":"space-y-3"}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-xs font-semibold text-text-secondary tabular-nums" aria-live="polite">{unit.charAt(0).toUpperCase()+unit.slice(1)} {selected+1}/{labels.length}</span>
      <button type="button" className="min-h-11 px-2 text-sm font-semibold text-primary underline underline-offset-4" aria-pressed={all} onClick={()=>setAll(v=>!v)}>{all?"Học từng "+unit:allLabel}</button>
    </div>
    {!all&&!compact&&<label className="block text-xs font-medium text-text-secondary">Chọn {unit}
      <select aria-label={"Chọn "+unit} value={selected} onChange={e=>setIndex(Number(e.target.value))} className="mt-1 block min-h-11 w-full rounded-lg border border-border-input bg-white px-2 text-base text-text-primary">
        {labels.map((label,i)=><option key={i} value={i}>{i+1}. {label}</option>)}
      </select>
    </label>}
    {all ? <div className="space-y-6">{children}</div> : <div key={selected}>{children[selected]}</div>}
    {!all&&<div className="flex items-center justify-between gap-2" role="group" aria-label={"Điều hướng "+unit}>
      <button type="button" disabled={selected===0} className="min-h-11 rounded-lg border border-border-input bg-white px-3 text-sm font-semibold disabled:opacity-40" onClick={()=>setIndex(i=>Math.max(0,i-1))}>← Trước</button>
      <span className="text-xs text-text-secondary tabular-nums">{selected+1}/{labels.length}</span>
      <button type="button" disabled={selected===labels.length-1} className="min-h-11 rounded-lg border border-border-input bg-white px-3 text-sm font-semibold text-primary disabled:opacity-40" onClick={()=>setIndex(i=>Math.min(labels.length-1,i+1))}>Tiếp →</button>
    </div>}
  </div>;
}

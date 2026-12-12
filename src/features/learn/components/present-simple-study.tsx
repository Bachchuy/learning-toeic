"use client";
import {useState} from "react";
import {PRESENT_SIMPLE,presentSimpleSpans,presentSimpleInitialForm,type PresentSimpleKind,type PresentSimpleForm} from "@/core/presentSimpleTeaching";
import {TenseFormMatrix} from "./tense-matrix";
import {beMatrix,presentVerbMatrix} from "@/core/tenseMatrix";
import {InlineEnglish} from "./inline-english";
import {HighlightedExample,RecallableTranslation,SemanticLegend} from "./lesson-highlights-context";

const button=(active:boolean)=>"min-h-11 rounded-lg border px-2 py-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary "+(active?"border-primary bg-primary-subtle text-primary":"border-border-input bg-white text-text-secondary");
export function PresentSimpleStudy({recallMode,legacyStep,referenceTimeline}:{referenceTimeline?:React.ReactNode;recallMode:boolean;legacyStep?:string|null}){
 const [kind,setKind]=useState<PresentSimpleKind>("verb");
 const [form,setForm]=useState<PresentSimpleForm>(()=>presentSimpleInitialForm(legacyStep));
 const [index,setIndex]=useState(0);
 const data=PRESENT_SIMPLE[kind][form],ex=data.examples[index];
 const labels=kind==="verb"?["I / you / we / they","He / she / it"]:["I","He / she / it","You / we / they"];
 return <div data-present-simple className="space-y-3">
  <p className="text-base leading-relaxed">Hiện tại đơn nói về thói quen, sự thật hoặc trạng thái. Không nhất thiết là việc đang xảy ra ngay lúc nói.</p>
  <div role="group" aria-label="Loại động từ" className="grid grid-cols-2 gap-2">
   {(["verb","be"] as const).map(k=><button type="button" key={k} className={button(kind===k)} aria-pressed={kind===k} onClick={()=>{setKind(k);setIndex(0)}}>{k==="verb"?"Động từ thường":"Động từ be"}</button>)}
  </div>
  <div data-present-form={form} data-present-kind={kind} className="space-y-2">
   <div role="group" aria-label="Chọn chủ ngữ minh họa" className={"grid gap-1 "+(kind==="verb"?"grid-cols-2":"grid-cols-3")}>
    {labels.map((label,i)=><button key={label} lang="en" type="button" className={button(index===i)+" !text-xs"} aria-pressed={index===i} onClick={()=>setIndex(i)}>{label}</button>)}
   </div>
   <TenseFormMatrix rows={kind==="verb"?presentVerbMatrix(index):beMatrix(false,["am","is","are"][index])} selected={form} onSelect={setForm} label="Dạng câu hiện tại đơn"/>
   <p className="text-sm leading-relaxed"><InlineEnglish text={data.rule} enabled="present-simple"/></p>
   <div key={ex.en} className="space-y-1 rounded-lg border border-border-default bg-bg-page p-3" data-present-example>
    <p lang="en" className="break-words text-base font-semibold leading-relaxed"><HighlightedExample text={ex.en} semanticSpans={presentSimpleSpans(ex)}/></p>
    <RecallableTranslation textVi={ex.vi} recallMode={recallMode}/>
    <SemanticLegend text={ex.en} semanticSpans={presentSimpleSpans(ex)}/>
   </div>
   {kind==="verb"&&form==="affirmative"&&referenceTimeline}
   {kind==="verb"&&form==="affirmative"&&<details className="rounded-lg border border-border-default px-2.5"><summary className="min-h-11 cursor-pointer py-2.5 text-sm font-semibold">Cách thêm -s / -es</summary><div className="space-y-1 pb-2.5 text-sm"><p>Thông thường thêm <strong lang="en">-s</strong>: <strong lang="en">work → works</strong>.</p><p>Với -s, -sh, -ch, -x và một số từ như go/do, thêm -es: <strong lang="en">watch → watches; go → goes; do → does</strong>.</p><p>Phụ âm + y: đổi y thành -ies (<strong lang="en">study → studies</strong>); nguyên âm + y: thêm -s (<strong lang="en">play → plays</strong>).</p><p>Riêng <strong lang="en">have → has</strong>.</p></div></details>}
  </div>
 </div>;
}
export function PresentSimpleHabitTimeline(){return (
<div className="rounded-lg border border-border-default bg-bg-page p-3">
   <p className="text-xs font-semibold text-text-secondary">HÌNH DUNG MỘT THÓI QUEN</p>
   <svg viewBox="0 0 320 55" className="mx-auto block w-full max-w-sm" role="img" aria-label="Ba ngày liên tiếp Sarah chạy bộ buổi sáng; minh họa thói quen lặp lại.">
    <path d="M20 20H300" stroke="currentColor" className="text-text-secondary" strokeWidth="1.3"/>
    {[52,160,268].map((x,i)=><g key={x}><circle cx={x} cy="20" r="5" fill="currentColor" className="text-primary"/><text x={x} y="39" textAnchor="middle" fontSize="11" fill="currentColor" className="text-text-primary">{["Thứ hai","Thứ ba","Thứ tư"][i]}</text></g>)}
   </svg>
   <p className="text-xs text-text-secondary">Sarah chạy bộ mỗi sáng. Các chấm là những lần lặp lại, không khẳng định cô ấy đang chạy lúc này.</p>
  </div>
);}

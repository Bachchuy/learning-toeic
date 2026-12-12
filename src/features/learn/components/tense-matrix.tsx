"use client";
import {useState} from "react";
import type {TenseItem} from "@/core/grammarLessons";
import {FORM_KEYS,TENSE_MATRIX,MATRIX_OVERVIEW,MATRIX_PART,beMatrix,GOING_TO_DEMOS,PAST_BE_DEMOS,isMatrixTense,TENSE_MEANING,TENSE_VARIANTS,PAST_BE_VARIANTS,getVariantRows,getVariantExample,type MatrixForm,type MatrixToken} from "@/core/tenseMatrix";
import {SEMANTIC_ROLES,type SemanticSpan,type SemanticRole} from "@/core/lessonSemanticRoles";
import {getTenseDemo} from "../lib/playground";
import {InlineEnglish} from "./inline-english";
import {TenseTimeline} from "./tense-visual";
import {HighlightedExample,RecallableTranslation,SemanticLegend} from "./lesson-highlights-context";

const labels={affirmative:"Khẳng định",negative:"Phủ định",question:"Nghi vấn"};
const signs={affirmative:"+",negative:"−",question:"?"};
function Formula({tokens}:{tokens:readonly MatrixToken[]}){
 return <span data-grammar-formula className="flex flex-wrap items-center gap-x-1 gap-y-1 font-mono text-xs sm:text-sm" lang="en">{tokens.map((token,i)=>{
  const role=token.role,style=role?SEMANTIC_ROLES[role]:undefined;
  return <span key={i} className="inline-flex items-center gap-1">{i>0&&token.text!=="?"&&<span aria-hidden="true" className="text-text-secondary">+</span>}<span data-formula-role={role} title={style?.label} className="rounded px-1 py-0.5 font-semibold" style={style?{color:style.ink,backgroundColor:style.bg}:undefined}>{token.text}</span></span>;
 })}</span>;
}
export function TenseFormMatrix({rows,selected,onSelect,label="Dạng câu"}:{rows:Record<MatrixForm,readonly MatrixToken[]>;selected?:MatrixForm;onSelect?:(form:MatrixForm)=>void;label?:string}){
 return <div role="group" aria-label={label} data-tense-form-matrix className="overflow-hidden rounded-lg border border-border-default">
  <table className="w-full table-fixed border-collapse text-left text-sm">
   <thead className="bg-bg-page text-xs text-text-secondary"><tr><th scope="col" className="w-[100px] px-2 py-2 sm:w-[128px]">Dạng câu</th><th scope="col" className="px-2 py-2">Cấu trúc</th></tr></thead>
   <tbody className="divide-y divide-border-default">{FORM_KEYS.map(f=><tr key={f} data-matrix-form={f} className={selected===f?"bg-primary-subtle":"bg-white"}>
    <th scope="row" className="px-1.5 py-1 align-middle font-medium">{onSelect?<button type="button" aria-pressed={selected===f} onClick={()=>onSelect(f)} className={"min-h-11 w-full rounded-md px-1 text-left text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm "+(selected===f?"text-primary underline underline-offset-4":"text-text-secondary")}>{labels[f]}</button>:<span className="text-xs font-semibold">{signs[f]} {labels[f]}</span>}</th>
    <td className="px-2 py-2"><Formula tokens={rows[f]}/></td>
   </tr>)}</tbody>
  </table>
 </div>;
}
export function TenseMatrixStudy({tense,legacyStep,recallMode,reference=false}:{reference?:boolean;tense:TenseItem;legacyStep?:string|null;recallMode:boolean}){
 const [form,setForm]=useState<MatrixForm>(legacyStep?.endsWith("-negative")?"negative":legacyStep?.endsWith("-question")?"question":"affirmative");
 const [beKind,setBeKind]=useState(false);
 const [subjectIndex,setSubjectIndex]=useState(-1);
 if(!isMatrixTense(tense.id))return null;
 const variants=beKind?PAST_BE_VARIANTS:TENSE_VARIANTS[tense.id];
 const variant=variants?.[subjectIndex];
 const rows=variant?getVariantRows(tense.id,variant,beKind):beKind?beMatrix(true):TENSE_MATRIX[tense.id];
 const selectedExample=variant?getVariantExample(tense.id,variant,form,beKind):undefined;
 const demo=selectedExample??(beKind?PAST_BE_DEMOS[form]:tense.id==="near_future"?GOING_TO_DEMOS[form]:getTenseDemo(tense.id,form));
 const focus:readonly [string,SemanticRole][]|undefined=beKind?[[form==="question"?"Was":"was","linkingVerb"]]:tense.id==="near_future"?[[form==="question"?"Is":"is","auxiliary"],["going to","fixedPhrase"],["check","verb"]]:undefined;
 const spans:SemanticSpan[]|undefined=selectedExample?.spans??(focus&&demo?focus.map(([text,role])=>({start:demo.en.indexOf(text),text,role})):undefined);
 return <div className="space-y-2" data-tense-matrix-study={tense.id}>
  <p className="text-base leading-normal"><InlineEnglish text={TENSE_MEANING[tense.id]} enabled="tense"/></p>
  {tense.id==="past_simple"&&<div role="group" aria-label="Loại động từ" className="grid grid-cols-2 gap-2">{[false,true].map(k=><button key={String(k)} type="button" aria-pressed={beKind===k} onClick={()=>{setBeKind(k);setSubjectIndex(-1)}} className={"min-h-11 rounded-lg border px-2 text-sm font-semibold "+(beKind===k?"border-primary text-primary bg-primary-subtle":"border-border-default")}>{k?"Động từ be":"Động từ thường"}</button>)}</div>}
  {variants&&<div role="group" aria-label="Chọn chủ ngữ minh họa" className="flex flex-wrap gap-1">
   <button type="button" aria-pressed={subjectIndex===-1} onClick={()=>setSubjectIndex(-1)} className={"min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary "+(subjectIndex===-1?"border-primary bg-primary-subtle text-primary":"border-border-default")}>Tổng quát</button>
   {variants.map((v,i)=><button key={v.label} lang="en" type="button" aria-pressed={subjectIndex===i} onClick={()=>setSubjectIndex(i)} className={"min-h-11 flex-1 rounded-lg border px-2 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-primary "+(subjectIndex===i?"border-primary bg-primary-subtle text-primary":"border-border-default")}>{v.label}</button>)}
  </div>}
  <TenseFormMatrix rows={rows} selected={form} onSelect={setForm}/>
  {demo&&<div key={demo.en} className="space-y-1 rounded-lg border border-border-default bg-bg-page p-3" aria-live="polite" data-matrix-example>
   <p lang="en" className="break-words text-base font-semibold leading-relaxed"><HighlightedExample text={demo.en} semanticSpans={spans}/></p>
   <SemanticLegend text={demo.en} semanticSpans={spans}/><RecallableTranslation textVi={demo.vi} recallMode={recallMode}/>
  </div>}
  {tense.id==="past_simple"&&!beKind&&<p className="text-sm"><InlineEnglish enabled="tense" text={form==="affirmative"?"Dùng V2 để kể việc đã qua. Ví dụ bất quy tắc là send → sent.":"Did đã mang dấu hiệu quá khứ. Sau did not hoặc sau chủ ngữ trong câu hỏi, dùng nguyên mẫu."}/></p>}
  {variant&&<p className="text-sm text-text-secondary"><span lang="en">{variant.subject}</span> đi với <strong lang="en">{variant.first}</strong>{form==="question"?" · Đảo lên trước chủ ngữ để hỏi.":form==="negative"?<> · Thêm <span lang="en">not</span> ngay sau từ này.</>:"."}</p>}
  {form==="affirmative"&&tense.id!=="near_future"&&<details open={reference||undefined} className="rounded-lg border border-border-default px-2"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Hình dung trên trục thời gian</summary><TenseTimeline tense={tense}/></details>}
  <p className="text-xs leading-relaxed text-text-secondary">S: chủ ngữ · V: nguyên mẫu · V2: dạng quá khứ · V3: quá khứ phân từ. Chọn dòng để đổi ví dụ.</p>
  {tense.id==="past_simple"&&beKind&&<p className="text-sm text-text-secondary"><InlineEnglish text="I, he, she, it dùng was. You, we, they dùng were. Không dùng did với mẫu be này." enabled="tense"/></p>}
 </div>;
}
export function TenseOverviewMatrix({tenses,onSelect,current}:{tenses:TenseItem[];onSelect:(part:number,step:string)=>void;current?:string}){
 return <div data-tense-overview-matrix className="space-y-2">
  <table className="w-full table-fixed border-collapse text-center text-xs">
   <thead><tr className="bg-bg-page"><th scope="col" className="w-[22%] p-1">Dạng</th>{["Quá khứ","Hiện tại","Tương lai"].map(l=><th key={l} scope="col" className="p-1">{l}</th>)}</tr></thead>
   <tbody>{MATRIX_OVERVIEW.map(row=><tr key={row.label}><th scope="row" className="border border-border-default p-1 text-left font-medium">{row.label}</th>{row.ids.map(id=>{const tense=tenses.find(t=>t.id===id);return <td key={id} className="border border-border-default p-0.5">{tense&&<button type="button" aria-current={current?.startsWith(id+"-")?"step":undefined} aria-label={tense.nameVi} className={"min-h-11 w-full break-words rounded px-0.5 py-1 font-semibold focus-visible:outline-2 focus-visible:outline-primary "+(current?.startsWith(id+"-")?"bg-primary-subtle text-primary":"hover:bg-bg-page text-text-primary")} onClick={()=>onSelect(MATRIX_PART[tense.group],id+"-form")}>{tense.nameVi}</button>}</td>})}</tr>)}</tbody>
  </table>
  <button type="button" className="min-h-11 rounded-lg border border-border-default px-2 text-sm font-semibold text-primary" onClick={()=>onSelect(2,"near_future-form")}>Be going to — cấu trúc tương lai bổ sung</button>
 </div>;
}

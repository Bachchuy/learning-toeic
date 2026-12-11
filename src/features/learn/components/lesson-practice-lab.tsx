"use client";

import {useState} from "react";
import type {TenseItem} from "@/core/grammarLessons";
import {Tenses,Assembly,WordLab,Conditional} from "./grammar-playground";
import {GRAMMAR_SKETCHES,SKETCH_GUIDANCE} from "./grammar-sketch";
import {SpatialLab,VoiceMotionLab,ModalSceneLab,WordFactoryLab,ClauseBuilderLab,ComparisonSimulator} from "./grammar-animation-labs";

type Topic = keyof typeof GRAMMAR_SKETCHES;
type ContrastTopic = Exclude<Topic,"tenses"|"word_form"|"passive_voice"|"conditionals">;
// The prompts only ask learners to distinguish the already-present Academy examples.
export const CONTRAST_PROMPTS: Record<ContrastTopic,readonly [string,string]> = {
 subject_verb:["Chọn câu có chủ ngữ số ít.","Chọn câu có chủ ngữ số nhiều."],
 conjunctions_prepositions:["Chọn từ nối theo sau bởi mệnh đề.","Chọn cấu trúc theo sau bởi cụm danh từ."],
 gerund_infinitive:["Cô ấy thích đọc sách. Chọn câu đúng nghĩa.","Cô ấy dự định đọc sách. Chọn câu đúng nghĩa."],
 participles:["Chọn câu mô tả tác nhân gây cảm xúc.","Chọn câu mô tả người cảm nhận."],
 relative_clauses:["Chọn câu đơn không có mệnh đề quan hệ.","Chọn câu có mệnh đề quan hệ bổ nghĩa cho danh từ."],
 comparisons:["Chọn mẫu so sánh hơn.","Chọn mẫu so sánh bằng."],
 nouns_pronouns:["Chọn câu dùng cụm danh từ làm chủ ngữ.","Chọn câu dùng đại từ thay cho cụm danh từ."],
 adjectives_adverbs:["Chọn cụm có tính từ bổ nghĩa cho danh từ.","Chọn cụm có trạng từ bổ nghĩa cho động từ."],
 modals:["Người quản lý cho phép nhân viên ra về. Chọn câu phù hợp.","Người quản lý yêu cầu nhân viên rời đi. Chọn câu phù hợp."],
 inversion:["Chọn câu có trật tự chủ ngữ trước trợ động từ.","Chọn câu đảo trợ động từ lên trước chủ ngữ."],
 collocations:["Chọn cụm có nghĩa đưa ra quyết định.","Chọn cụm có nghĩa nghỉ giải lao."],
 parallel_structure:["Chọn chuỗi các động từ nguyên mẫu.","Chọn chuỗi các dạng V-ing."],
};
const control="min-h-11 rounded-xl border border-border-input bg-white px-3 py-2 text-sm font-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]";
function ContrastLab({topic}:{topic:ContrastTopic}){
 const sketch=GRAMMAR_SKETCHES[topic],prompts=CONTRAST_PROMPTS[topic];
 const [question,setQuestion]=useState(0),[choice,setChoice]=useState<number|null>(null);
 const options=[sketch.before.filter(Boolean).join(" "),sketch.after.filter(Boolean).join(" ")];
 return <div className="space-y-3">
  <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="font-bold text-text-primary">{sketch.title}</h3><span className="font-mono text-xs text-text-secondary">TÌNH HUỐNG {question+1}/2</span></div>
  <p className="font-semibold text-text-primary">{prompts[question]}</p>
  <div role="group" aria-label="Chọn cấu trúc phù hợp" className="grid gap-2">
   {options.map((option,i)=><button key={i} type="button" aria-pressed={choice===i} onClick={()=>setChoice(i)} className={control+" text-left break-words "+(choice===i?"border-[#6D28D9] bg-[#F3ECFF]":"")}><span lang="en">{option}</span>{choice===i&&<span className="mt-1 block text-xs">Đã chọn</span>}</button>)}
  </div>
  {choice!==null&&<div role="status" className="space-y-1 rounded-xl bg-[#F3ECFF] p-3 text-sm text-text-primary"><p className="font-bold">{choice===question?"Chính xác!":"Chưa phù hợp. Thử lựa chọn còn lại."}</p><p>{SKETCH_GUIDANCE[topic].explanations[choice]}</p>{choice!==question&&<p>{SKETCH_GUIDANCE[topic].explanations[question]}</p>}</div>}
  <div className="flex flex-wrap items-center justify-between gap-2"><button type="button" className={control} onClick={()=>{setQuestion(0);setChoice(null)}}>Thử lại từ đầu</button><button type="button" className={control} disabled={choice!==question} onClick={()=>{setQuestion(q=>1-q);setChoice(null)}}>{question===0?"Tình huống tiếp":"Quay về tình huống 1"}</button></div>
 </div>;
}
/** One topic-level activity per workspace, mounted only when requested. */
export function LessonPracticeLab({tagCode,tenses=[],guided=false}:{tagCode:string;tenses?:TenseItem[];guided?:boolean}){
 const [open,setOpen]=useState(guided);
 const [activity,setActivity]=useState<"visual"|"exercise">("visual");
 if(!Object.prototype.hasOwnProperty.call(GRAMMAR_SKETCHES,tagCode))return null;
 const topic=tagCode as Topic;
 const hasVisual=["conjunctions_prepositions","passive_voice","modals","word_form","relative_clauses","comparisons"].includes(topic);
 const showVisual=hasVisual&&activity==="visual";
 return <section id="lesson-application" tabIndex={-1} aria-label="Vận dụng tương tác" className="studio-grammar scroll-mt-24 space-y-3 rounded-xl border border-border-default bg-white p-3 sm:p-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><p className="font-mono text-xs font-bold studio-accent">BỔ TRỢ CHỦ ĐIỂM</p><h2 className="mt-1 text-lg font-bold text-text-primary">Thực hành tương tác</h2><p className="mt-1 text-sm text-text-secondary">Chọn mô phỏng để khám phá. Không tính điểm tự luyện.</p></div><button type="button" aria-expanded={open} aria-controls="lesson-lab-content" className={control+" studio-accent"} onClick={()=>setOpen(v=>!v)}>{open?"Thu gọn thực hành":"Mở thực hành tương tác"}</button></div>
 <div id="lesson-lab-content" hidden={!open} className="space-y-3">{open&&hasVisual&&<div role="group" aria-label="Chọn loại thực hành" className="flex flex-wrap gap-2"><button type="button" aria-pressed={activity==="visual"} className={control+(activity==="visual"?" !border-primary !bg-primary-subtle text-primary":"")} onClick={()=>setActivity("visual")}>Quan sát mô phỏng</button><button type="button" aria-pressed={activity==="exercise"} className={control+(activity==="exercise"?" !border-primary !bg-primary-subtle text-primary":"")} onClick={()=>setActivity("exercise")}>Bài tương tác bổ sung</button></div>}{open&&showVisual&&topic==="conjunctions_prepositions"&&<SpatialLab/>}{open&&showVisual&&topic==="passive_voice"&&<VoiceMotionLab/>}{open&&showVisual&&topic==="modals"&&<ModalSceneLab/>}{open&&showVisual&&topic==="word_form"&&<WordFactoryLab/>}{open&&showVisual&&topic==="relative_clauses"&&<ClauseBuilderLab/>}{open&&showVisual&&topic==="comparisons"&&<ComparisonSimulator/>}{open&&!showVisual&&(topic==="tenses"?<Tenses tenses={tenses}/>:topic==="word_form"?<WordLab/>:topic==="passive_voice"?<Assembly initialVariant={1}/>:topic==="conditionals"?<Conditional/>:<ContrastLab topic={topic}/>)}</div>
 {!guided&&<a href="#lesson-practice" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4">Đến bài tập kiểm chứng ↓</a>}
 </section>;
}
export function LessonLearningPath(){
 const items=[["01","Quan sát","lesson-observation"],["02","Khám phá","lesson-discovery"],["03","Giải thích","lesson-explanation"],["04","Vận dụng","lesson-application"],["05","Kiểm chứng","lesson-practice"]] as const;
 return <nav aria-label="Các bước học tương tác" className="rounded-2xl border border-border-default bg-white p-3"><p className="mb-2 text-xs font-semibold text-text-secondary">CÁCH HỌC · CHỌN BƯỚC ĐỂ ĐI ĐẾN NỘI DUNG</p><ol className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">{items.map(([n,label,id])=><li key={id} className="min-w-0"><a href={"#"+id} onClick={()=>{const target=document.getElementById(id);const disclosure=target?.closest("details")??(id==="lesson-observation"?target?.querySelector("details"):null);if(disclosure)disclosure.open=true;}} className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg bg-bg-page px-2 py-2 text-xs font-semibold text-text-primary underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-[#6D28D9]"><span className="font-mono studio-accent">{n}</span>{label}</a></li>)}</ol></nav>;
}

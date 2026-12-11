"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, Lightbulb, ArrowRight, RotateCcw, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLessonTutorSteps,getModuleTutorEntries } from "../lib/lesson-tutor";
import type {LessonMicroModule} from "@/core/grammarLessons";
import {TutorSentence} from "./tutor-sentence";
import {InlineEnglish} from "./inline-english";

export function LessonTutor({tagCode,module}:{tagCode:string;module?:LessonMicroModule}){
 const steps=module?getModuleTutorEntries(tagCode,module).map(e=>e.question):getLessonTutorSteps(tagCode);
 const [open,setOpen]=useState(false);
 const [index,setIndex]=useState(0);
 const [choice,setChoice]=useState<number|null>(null);
 const [hint,setHint]=useState(false);
 const [mistake,setMistake]=useState(false);
 const [revealed,setRevealed]=useState(false);
 const [independent,setIndependent]=useState(0);
 const [finished,setFinished]=useState(false);
 const heading=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{if(open)heading.current?.focus();},[index,finished,open]);
 if(!steps.length)return null;
 const current=steps[index],inlineEnglish=tagCode==="word_form"&&(module&&module.index>=3?"extended":!module||module.index>=1),correct=choice===current.correct,done=correct||revealed;
 function resetStep(){setChoice(null);setHint(false);setMistake(false);setRevealed(false);}
 function answer(i:number){
  if(done)return;
  setChoice(i);
  if(i!==current.correct)setMistake(true);
 }
 function next(){
  if(!done)return;
  if(correct&&!hint&&!mistake&&!revealed)setIndependent(n=>n+1);
  if(index===steps.length-1)setFinished(true);
  else{setIndex(i=>i+1);resetStep();}
 }
 function restart(){setIndex(0);setFinished(false);setIndependent(0);resetStep();}
 return <section aria-label="Gia sư tương tác" className="rounded-xl border border-border-default bg-white p-3 sm:p-4 space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-3">
   <div className="flex items-start gap-2 min-w-0">
    <MessageCircle className="size-5 shrink-0 text-primary mt-0.5" aria-hidden="true"/>
    <div><h2 className="font-semibold text-text-primary">Học cùng gia sư</h2><p className="text-sm text-text-secondary">Suy luận, nhận gợi ý rồi thử một câu mới.</p></div>
   </div>
   <Button type="button" aria-expanded={open} aria-controls="lesson-tutor-content" onClick={()=>setOpen(v=>!v)}>{open?"Thu gọn gia sư":"Bắt đầu hỏi đáp"}</Button>
  </div>
  <div id="lesson-tutor-content" hidden={!open} className="space-y-3">
   <p className="text-xs text-text-secondary">Phiên hỏi đáp theo kịch bản · Không tính điểm, không lưu dữ liệu.</p>
   {finished?<div className="rounded-lg border border-border-default p-4 space-y-3">
    <h3 ref={heading} tabIndex={-1} className="text-lg font-semibold outline-none">Hoàn thành phiên hỏi đáp</h3>
    <p className="text-sm">Bạn đã trả lời độc lập ngay lần đầu {independent}/{steps.length} câu (không dùng gợi ý).</p>
    <p className="text-sm text-text-secondary">{independent===steps.length?"Hãy thử vận dụng quy tắc vào bài tập bên dưới.":"Hãy xem lại quy tắc và thử giải thích bằng lời của mình trước khi luyện tiếp."}</p>
    <Button type="button" onClick={restart}><RotateCcw size={16} aria-hidden="true"/> Học lại</Button>
    <a href="#lesson-practice" className="block min-h-11 py-3 text-sm font-semibold text-primary underline underline-offset-4">Đến bài tự luyện</a>
   </div>:<>
    <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-text-secondary"><span>{index===0?"Nhận diện bản chất":"Vận dụng vào câu mới"}</span><span className="tabular-nums">Lượt {index+1}/{steps.length}</span></div>
    <div className="rounded-lg bg-bg-page border border-border-default p-4 space-y-2">
     <p className="text-xs font-semibold text-primary">Gia sư hỏi</p>
     <TutorSentence question={current} showSolution={done}/>
     <h3 ref={heading} tabIndex={-1} className="text-sm leading-relaxed font-medium outline-none"><InlineEnglish text={current.prompt} enabled={inlineEnglish}/></h3>
    </div>
    <div role="group" aria-label="Câu trả lời của bạn" className="grid gap-2">
     {current.choices.map((option,i)=><button key={i} type="button" disabled={done} aria-pressed={choice===i} onClick={()=>answer(i)} data-result={revealed?(i===current.correct?"review":"inactive"):choice===i?(correct?"correct":"retry"):done?"inactive":"idle"} className="study-answer min-h-12 w-full rounded-lg border border-border-input bg-white px-3 py-2 text-left text-sm leading-relaxed text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      <span className="mr-2 font-mono text-xs">{String.fromCharCode(65+i)}.</span>{option.label}{correct&&!revealed&&choice===i&&<CheckCircle2 className="study-check ml-2 inline size-5" aria-hidden="true"/>}{choice===i&&<span className="block text-xs font-medium mt-1">{correct?"Đã chọn · đúng":"Đã chọn · chưa đúng"}</span>}
     </button>)}
    </div>
    {hint&&<p className="rounded-lg bg-bg-page border border-border-default p-3 text-sm leading-relaxed" role="status"><strong>Gợi ý: </strong><InlineEnglish text={current.hint} enabled={inlineEnglish}/></p>}
    {(choice!==null||revealed)&&<div role="status" data-result={revealed?"review":correct?"correct":"retry"} className="study-feedback rounded-lg border border-border-default bg-bg-page p-3 space-y-1 text-sm leading-relaxed">
     <p className="flex items-center gap-2 font-semibold">{!revealed&&(correct?<CheckCircle2 className="size-5 shrink-0" aria-hidden="true"/>:<AlertCircle className="size-5 shrink-0" aria-hidden="true"/>)}{revealed?"Cách giải mẫu":correct?"Chính xác!":"Chưa đúng. Hãy thử lại."}</p>
     <p><InlineEnglish text={current.choices[revealed?current.correct:choice!].feedback} enabled={inlineEnglish}/></p>
     {revealed&&<p className="text-text-secondary">Đáp án: {current.choices[current.correct].label}</p>}
    </div>}
    <div className="flex flex-wrap items-center gap-2">
     {!done&&<Button type="button" onClick={()=>setHint(true)} disabled={hint}><Lightbulb size={16} aria-hidden="true"/> Gợi ý</Button>}
     {!done&&mistake&&<Button type="button" variant="ghost" onClick={()=>setRevealed(true)}>Xem cách giải</Button>}
     {done&&<Button type="button" onClick={next}>{index===steps.length-1?"Xem kết quả phiên":"Thử câu mới"}<ArrowRight size={16} aria-hidden="true"/></Button>}
    </div>
   </>}
  </div>
 </section>;
}

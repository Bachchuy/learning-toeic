"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {Button,buttonVariants} from "@/components/ui/button";
import type {ContrastGroup,ContrastPrompt,ContrastFeedback} from "@/core/confusable-words";
import {gradeConfusableAction} from "../confusable-actions";

type Props={lesson:Omit<ContrastGroup,"questions">;prompts:ContrastPrompt[]};
type Attempt={id:string;choice:string;feedback:ContrastFeedback};
export function ConfusablePractice({lesson,prompts}:Props){
 const [phase,setPhase]=useState<"learn"|"quiz"|"summary">("learn");
 const [index,setIndex]=useState(0),[choice,setChoice]=useState("");
 const [attempts,setAttempts]=useState<Attempt[]>([]);
 const [pending,setPending]=useState(false),[error,setError]=useState("");
 const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null);
 const prompt=prompts[index],result=attempts.find(a=>a.id===prompt?.id);
 useEffect(()=>{heading.current?.focus()},[phase,index]);
 async function submit(){
  if(!prompt||!choice||result||lock.current)return;
  lock.current=true;setPending(true);setError("");
  try{
   const res=await gradeConfusableAction(lesson.id,prompt.id,choice);
   if(!res.ok){setError(res.error);return;}
   setAttempts(prev=>[...prev,{id:prompt.id,choice,feedback:res.feedback}]);
  }catch{setError("Chưa kiểm tra được. Hãy thử lại.");}
  finally{lock.current=false;setPending(false);}
 }
 function next(){if(!result)return;setChoice("");setError("");if(index+1<prompts.length)setIndex(i=>i+1);else setPhase("summary");}
 const score=attempts.filter(a=>a.feedback.correct).length;
 return <section className="mx-auto max-w-3xl space-y-3 p-3 sm:space-y-4 sm:p-4">
 <div className="flex flex-wrap items-center justify-between gap-2"><Link href="/vocab/confusables" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Các nhóm từ</Link><span className="text-xs text-text-secondary">Luyện tự do · Không ghi FSRS</span></div>
 <header className="space-y-1"><p className="text-[11px] font-bold uppercase tracking-wide text-primary">Confusable Words</p><h1 lang="en" className="text-xl font-bold tracking-tight sm:text-3xl">{lesson.title}</h1><p className="text-sm text-text-secondary">{lesson.focus}</p></header>
 {phase==="learn"?<div className="space-y-4"><h2 ref={heading} tabIndex={-1} className="text-lg font-bold focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">Hiểu sự khác biệt</h2><div className="grid gap-3 sm:grid-cols-2">{lesson.words.map(w=><article key={w.word} className="min-w-0 space-y-3 rounded-xl border border-border-default bg-white p-4"><div><h3 lang="en" className="text-2xl font-bold text-primary">{w.word}</h3><p className="text-sm text-text-secondary">{w.pos}</p></div><p className="font-semibold">{w.meaning}</p><p lang="en" className="break-words rounded-lg bg-bg-muted p-3 text-sm font-semibold">{w.pattern}</p><p lang="en" className="break-words leading-relaxed">{w.example}</p><p lang="vi" className="text-sm text-text-secondary">{w.translation}</p></article>)}</div><aside aria-label="Điểm cần lưu ý" className="space-y-2 rounded-xl border border-border-default bg-white p-4"><h3 className="font-bold">Điểm cần lưu ý</h3><p className="text-sm leading-relaxed">{lesson.note}</p><details><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Tài liệu đối chiếu</summary>{lesson.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="block min-h-11 break-words py-2 text-sm text-primary underline">{s.label}</a>)}</details></aside><Button variant="primary" size="cta" className="w-full" disabled={!prompts.length} onClick={()=>setPhase("quiz")}>Bắt đầu kiểm tra</Button><p className="text-xs text-text-secondary">Ví dụ tự biên soạn · Bài thử nghiệm, chưa được chuyên gia duyệt.</p></div>:phase==="summary"?<div className="space-y-4 rounded-xl border border-border-default bg-white p-5"><h2 ref={heading} tabIndex={-1} className="text-xl font-bold focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">Hoàn thành bài luyện</h2><p className="text-3xl font-bold tabular-nums text-primary">{score}/{prompts.length}</p><p className="text-sm text-text-secondary">Số câu chọn đúng ở lượt đầu sau bài học, không phải điểm TOEIC.</p><ul className="divide-y divide-border-default">{attempts.map(a=><li key={a.id} className="space-y-1 py-3"><p lang="en" className="font-medium">{prompts.find(p=>p.id===a.id)?.sentence.replace("____",a.feedback.answer)}</p><p className="text-sm">{a.feedback.correct?"Đúng":"Cần ôn lại"} · {a.feedback.reason}</p></li>)}</ul><Link href="/vocab/confusables" className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Chọn nhóm tiếp theo</Link></div>:prompt?<div className="space-y-4 rounded-xl border border-border-default bg-white p-4 sm:p-6"><h2 ref={heading} tabIndex={-1} className="text-sm font-semibold text-text-secondary focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">Câu {index+1}/{prompts.length}</h2><div role="progressbar" aria-label="Tiến độ bài kiểm tra" aria-valuemin={0} aria-valuemax={prompts.length} aria-valuenow={attempts.length} className="h-2 overflow-hidden rounded-full bg-bg-muted"><div className="h-full bg-primary" style={{width:attempts.length/prompts.length*100+"%"}}/></div><p lang="en" className="break-words rounded-xl bg-bg-muted p-4 text-xl font-semibold leading-relaxed">{result?prompt.sentence.replace("____",result.feedback.answer):prompt.sentence}</p><form className="space-y-3" onSubmit={e=>{e.preventDefault();void submit()}}><fieldset disabled={pending||!!result} className="space-y-2"><legend className="mb-2 text-sm font-semibold">Chọn từ phù hợp</legend>{prompt.options.map(o=><label key={o} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border border-border-default p-3 text-base"><input type="radio" name="contrast-choice" checked={choice===o} value={o} onChange={()=>setChoice(o)}/><span lang="en">{o}</span></label>)}</fieldset>{error&&<p role="alert" className="text-sm">{error}</p>}{!result?<Button type="submit" variant="primary" size="cta" className="w-full" disabled={!choice||pending}>{pending?"Đang kiểm tra…":"Kiểm tra"}</Button>:<><div role="status" className="space-y-2 rounded-lg border border-border-default bg-bg-muted p-4"><p className="font-bold">{result.feedback.correct?"Chính xác":"Chưa chính xác"}</p><p>Đáp án: <strong lang="en">{result.feedback.answer}</strong></p><p className="text-sm leading-relaxed">{result.feedback.reason}</p></div><Button type="button" variant="primary" size="cta" className="w-full" onClick={next}>{index+1===prompts.length?"Xem tổng kết":"Câu tiếp theo"}</Button></>}</form></div>:<p role="status">Chưa có câu hỏi phù hợp.</p>}
 </section>;
}

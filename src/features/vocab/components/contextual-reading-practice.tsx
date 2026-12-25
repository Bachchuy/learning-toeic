"use client";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import {Button,buttonVariants} from "@/components/ui/button";
import type {ReadingLesson,ReadingPrompt,ReadingWord,ReadingFeedback} from "@/core/contextual-reading";
import {gradeContextualReadingAction} from "../contextual-reading-actions";
type Props={lesson:ReadingLesson;prompts:ReadingPrompt[];words:ReadingWord[]};
type Attempt={id:string;choice:string;feedback:ReadingFeedback};
export function ContextualReadingPractice({lesson,prompts,words}:Props){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState("");
 const [attempts,setAttempts]=useState<Attempt[]>([]);
 const [pending,setPending]=useState(false),[error,setError]=useState("");
 const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null);
 const prompt=prompts[index],result=attempts.find(a=>a.id===prompt?.id),done=index>=prompts.length;
 useEffect(()=>{heading.current?.focus()},[index]);
 async function submit(){
  if(!prompt||!choice||result||lock.current)return;
  lock.current=true;setPending(true);setError("");
  try{
   const res=await gradeContextualReadingAction(lesson.id,prompt.id,choice);
   if(!res.ok){setError(res.error);return;}
   setAttempts(prev=>prev.some(a=>a.id===prompt.id)?prev:[...prev,{id:prompt.id,choice,feedback:res.feedback}]);
  }catch{setError("Chưa kiểm tra được. Hãy thử lại.");}
  finally{lock.current=false;setPending(false);}
 }
 function next(){if(!result)return;setChoice("");setError("");setIndex(i=>i+1);}
 const score=attempts.filter(a=>a.feedback.correct).length;
 return <section className="mx-auto max-w-5xl space-y-3 p-3 sm:space-y-4 sm:p-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><Link href="/vocab/reading" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Các bài đọc</Link><span className="text-xs text-text-secondary">Luyện tự do · Không ghi FSRS</span></div>
  <header className="space-y-1"><p className="text-[11px] font-bold uppercase tracking-wide text-primary">{lesson.kind}</p><h1 className="text-xl font-bold tracking-tight sm:text-3xl" lang="en">{lesson.title}</h1><p className="text-xs text-text-secondary">Văn bản hư cấu tự biên soạn · Không phải đề thi ETS</p></header>
  {!prompts.length?<div className="rounded-xl border border-border-default bg-white p-4"><h2 className="font-bold">Chưa có câu hỏi</h2><Link href="/vocab/reading" className="inline-flex min-h-11 items-center text-primary underline">Chọn bài khác</Link></div>:<>
  <div role="progressbar" aria-label="Tiến độ bài đọc" aria-valuemin={0} aria-valuemax={prompts.length} aria-valuenow={attempts.length} className="h-2 overflow-hidden rounded-full bg-bg-muted"><div className="h-full bg-primary" style={{width:attempts.length/prompts.length*100+"%"}}/></div>
  <div className="grid items-start gap-4 lg:grid-cols-2">
   <article aria-label="Văn bản" className="min-w-0 space-y-3 rounded-xl border border-border-default bg-white p-3 sm:space-y-4 sm:p-6">
    <h2 className="text-base font-bold sm:text-lg">Văn bản</h2>
    {lesson.paragraphs.map((p,i)=><p key={i} lang="en" className="whitespace-pre-line break-words leading-relaxed">{p}</p>)}
   </article>
   {done?<div className="min-w-0 space-y-4 rounded-xl border border-border-default bg-white p-4 sm:p-6"><h2 ref={heading} tabIndex={-1} className="text-xl font-bold">Hoàn thành bài đọc</h2><p className="text-3xl font-bold tabular-nums text-primary">{score}/{prompts.length}</p><p className="text-sm text-text-secondary">Số câu đúng lượt đầu, không phải điểm TOEIC.</p><h3 className="font-bold">Từ vựng trong văn bản</h3><dl className="divide-y divide-border-default">{words.map(w=><div key={w.word} className="py-2"><dt lang="en" className="font-semibold">{w.word}</dt><dd className="text-sm text-text-secondary">{w.meaning}</dd></div>)}</dl><h3 className="font-bold">Xem lại kết quả</h3>{attempts.map(a=><div key={a.id} className="space-y-1 rounded-lg bg-bg-muted p-3"><p lang="en" className="text-sm font-semibold">{prompts.find(p=>p.id===a.id)?.stem}</p><p className="text-sm">{a.feedback.correct?"Đúng":"Cần ôn lại"} · {a.feedback.reason}</p></div>)}<Link href="/vocab/reading" className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Chọn bài đọc khác</Link></div>:<div className="min-w-0 space-y-3 rounded-xl border border-border-default bg-white p-3 sm:space-y-4 sm:p-6">
    <h2 ref={heading} tabIndex={-1} className="text-sm font-semibold text-text-secondary focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">Câu {index+1}/{prompts.length}</h2>
    <p lang="en" className="break-words text-lg font-semibold leading-relaxed">{prompt.stem}</p>
    <form className="space-y-3" onSubmit={e=>{e.preventDefault();void submit();}}>
     <fieldset disabled={pending||!!result} className="space-y-2"><legend className="mb-2 text-sm font-semibold">Chọn đáp án</legend>{prompt.options.map(o=><label key={o} className="flex min-h-12 items-center gap-3 rounded-lg border border-border-default p-3"><input type="radio" name="reading-choice" value={o} checked={choice===o} onChange={()=>setChoice(o)}/><span lang="en" className="min-w-0 break-words">{o}</span></label>)}</fieldset>
     {error&&<p role="alert" className="text-sm">{error}</p>}
     {!result?<Button variant="primary" size="cta" className="w-full" type="submit" disabled={!choice||pending}>{pending?"Đang kiểm tra…":"Kiểm tra"}</Button>:<><div role="status" className="space-y-3 rounded-lg border border-border-default bg-bg-muted p-4"><p className="font-bold">{result.feedback.correct?"Chính xác":"Chưa chính xác"}</p><p className="text-sm">Đáp án: <strong lang="en">{result.feedback.answer}</strong></p><div className="space-y-1 border-l-2 border-primary pl-3"><p className="text-xs font-semibold text-text-secondary">Bằng chứng trong văn bản</p><blockquote lang="en" className="break-words text-sm leading-relaxed">{result.feedback.evidence}</blockquote></div><p className="text-sm leading-relaxed">{result.feedback.reason}</p></div><Button variant="primary" size="cta" className="w-full" type="button" onClick={next}>{index+1===prompts.length?"Xem tổng kết":"Câu tiếp theo"}</Button></>}
    </form>
   </div>}
  </div></>}
 </section>;
}

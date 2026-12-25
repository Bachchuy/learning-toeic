"use client";
import Link from "next/link";
import {useRef,useState,useEffect} from "react";
import {Button,buttonVariants} from "@/components/ui/button";
import {gradeContextualAction} from "../contextual-actions";
import type {ClozePrompt,ClozeFeedback} from "@/core/contextual-cloze";

type Props={prompts:ClozePrompt[];deckId:string;sourceName:string;topic:string;page:number;pages:number;nextHref?:string};
type Result={id:number;feedback:ClozeFeedback;answer:string};
export function ContextualPractice({prompts,deckId,sourceName,topic,page,pages,nextHref}:Props){
 const [results,setResults]=useState<Result[]>([]);
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState("");
 const [pending,setPending]=useState(false);
 const [error,setError]=useState("");
 const lock=useRef(false);
 const heading=useRef<HTMLHeadingElement>(null);
 const current=prompts[index];
 const result=results.find(r=>r.id===current?.id);
 const done=index>=prompts.length;
 useEffect(()=>{heading.current?.focus()},[index]);
 async function submit(skip=false){
  if(!current||result||lock.current||(!skip&&!answer.trim()))return;
  lock.current=true;setPending(true);setError("");
  const submitted=skip?"":answer.trim();
  try{
   const response=await gradeContextualAction(deckId,current.id,submitted);
   if(!response.ok){setError(response.error);return;}
   setResults(prev=>[...prev,{id:current.id,feedback:response.feedback,answer:submitted}]);
  }catch{setError("Chưa kiểm tra được câu trả lời. Hãy thử lại.");}
  finally{lock.current=false;setPending(false);}
 }
 function next(){if(!result)return;setAnswer("");setError("");setIndex(i=>i+1);}
 const correct=results.filter(r=>r.feedback.correct).length;
 return <section className="mx-auto max-w-2xl space-y-3 p-3 sm:space-y-4 sm:p-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><Link href="/vocab/contextual" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Đổi bài luyện</Link><span className="text-xs text-text-secondary">Luyện tự do · Không ghi FSRS</span></div>
  <header className="space-y-1"><p className="text-[11px] font-bold uppercase tracking-wide text-primary">{sourceName}{topic?" · "+topic:""}</p><h1 className="text-xl font-bold sm:text-2xl">Điền từ trong ngữ cảnh</h1><p className="text-xs text-text-secondary">Nhóm {page}/{pages}</p></header>
  {!prompts.length?<div className="space-y-3 rounded-xl border border-border-default bg-white p-4"><h2 className="text-lg font-bold">Chưa có câu phù hợp</h2><p className="text-sm">Chọn bộ từ hoặc chủ đề khác.</p><Link href="/vocab/contextual" className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Chọn lại</Link></div>:<>
  <div role="progressbar" aria-label="Tiến độ bài luyện" aria-valuemin={0} aria-valuemax={prompts.length} aria-valuenow={results.length} className="h-2 overflow-hidden rounded-full bg-bg-muted"><div className="h-full bg-primary" style={{width:results.length/prompts.length*100+"%"}}/></div>
  {done?<div className="space-y-4 rounded-xl border border-border-default bg-white p-4 sm:p-6"><h2 ref={heading} tabIndex={-1} className="text-xl font-bold">Hoàn thành bài luyện</h2><p className="text-3xl font-bold tabular-nums text-primary">{correct}/{prompts.length}</p><p className="text-sm text-text-secondary">Khớp từ mục tiêu ở lượt đầu. Đây không phải điểm TOEIC hay mức độ ghi nhớ dài hạn.</p><ul className="divide-y divide-border-default">{results.map(r=><li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span lang="en" className="font-semibold break-words">{r.feedback.target}</span><span className="text-sm">{r.feedback.correct?"Khớp":"Cần luyện thêm"}</span></li>)}</ul><Link href={nextHref||"/vocab/contextual"} className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>{nextHref?"Luyện nhóm tiếp theo":"Chọn bài luyện khác"}</Link></div>:<div className="space-y-5 rounded-xl border border-border-default bg-white p-4 sm:p-6">
   <h2 ref={heading} tabIndex={-1} className="text-sm font-semibold text-text-secondary focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">Câu {index+1}/{prompts.length}</h2>
   <div className="space-y-2 rounded-xl bg-bg-muted p-4"><p className="text-xs font-bold uppercase tracking-wide text-text-secondary">Câu ví dụ</p><p lang="en" className="break-words text-xl font-medium leading-loose">{current.before}<span aria-label="chỗ trống" className="inline-block min-w-16 border-b-2 border-primary px-1 text-center font-bold text-primary">{result?result.feedback.target:"____"}</span>{current.after}</p></div>
   <div className="space-y-1"><p className="text-xs font-semibold text-text-secondary">Nghĩa của từ mục tiêu{current.pos?" · "+current.pos:""}</p><p className="break-words font-semibold">{current.meaning}</p></div>
   {!result?<form className="space-y-3" onSubmit={e=>{e.preventDefault();void submit();}}><label className="block space-y-1 text-sm font-semibold">Từ còn thiếu<input lang="en" value={answer} onChange={e=>setAnswer(e.target.value)} maxLength={150} disabled={pending} autoComplete="off" autoCorrect="off" spellCheck={false} className="min-h-12 w-full rounded-lg border border-border-default bg-bg-page px-3 text-base" placeholder="Nhập từ hoặc cụm từ"/></label>{error&&<p role="alert" className="text-sm">{error}</p>}<Button type="submit" variant="primary" size="cta" className="w-full" disabled={pending||!answer.trim()}>{pending?"Đang kiểm tra…":"Kiểm tra"}</Button><Button type="button" variant="ghost" className="w-full" disabled={pending} onClick={()=>void submit(true)}>Chưa nhớ · xem đáp án</Button></form>:<>
   <div role="status" className="space-y-2 rounded-xl border border-border-default bg-bg-muted p-4"><p className="font-bold">{result.feedback.correct?"✓ Khớp từ mục tiêu":"Chưa khớp từ mục tiêu"}</p>{!result.feedback.correct&&<p className="break-words text-sm">Bạn trả lời: {result.answer||"Bỏ qua"}</p>}<p lang="en" className="break-words text-xl font-bold text-primary">{result.feedback.target}</p><p lang="en" className="break-words leading-relaxed">{result.feedback.sentence}</p>{result.feedback.translation&&<p lang="vi" className="border-t border-border-default pt-2 text-sm text-text-secondary">{result.feedback.translation}</p>}<p className="text-xs text-text-secondary">Cách diễn đạt khác có thể hợp lệ; bài này kiểm tra từ mục tiêu của câu gốc.</p></div>
   <Button variant="primary" size="cta" className="w-full" onClick={next}>{index+1===prompts.length?"Xem tổng kết":"Câu tiếp theo"}</Button></>}
  </div>}
  </>}
 </section>;
}

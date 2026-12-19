"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { GuidedWordContent, GuidedRecallFeedback } from "./guided-word-content";
import { encodeGuidedEvent, restoreGuidedCheckpoint, type CheckpointEvent } from "@/core/guided-continuity";
import { guidedStorageKey, readGuidedCheckpoints, writeGuidedCheckpoint, clearGuidedCheckpoints, useGuidedCheckpoints, useClientReady } from "../lib/guided-checkpoint-storage";
import { GUIDED_SIZES, guidedTransition, initialGuidedState, guidedOrder, guidedWordIndex, guidedNeedsRetry, normalizeRecall, type GuidedEvent, type GuidedSize, type GuidedWord } from "@/core/guided-vocab";

type Source={id:string;name:string;topics:{name:string;count:number}[]};
const field="min-h-11 w-full rounded-lg border border-[#8190A6] bg-white px-3 text-base text-text-primary focus-visible:outline-2 focus-visible:outline-primary";
export function GuidedSetup({sources,initialSource,initialTopic,initialSize,userId}:{sources:Source[];initialSource:string;initialTopic:string;initialSize:GuidedSize;userId?:string}){
  const [source,setSource]=useState(initialSource);
  const [topic,setTopic]=useState(initialTopic);
  const [size,setSize]=useState(initialSize);
  const topics=sources.find(s=>s.id===source)?.topics||[];
  const count=topic?topics.find(t=>t.name===topic)?.count||0:topics.reduce((n,t)=>n+t.count,0);
  return <section className="studio-vocabulary mx-auto max-w-2xl space-y-5 pb-12">
    <Link href="/vocab" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-secondary"><ArrowLeft size={18} aria-hidden/> Sổ từ vựng</Link>
    <header className="space-y-2"><p className="font-mono text-xs font-bold uppercase tracking-wider text-primary">Bài học có hướng dẫn</p><h1 className="text-3xl font-bold tracking-tight text-text-primary">Học từ mới</h1><p className="text-text-secondary">Hiểu từ trong ngữ cảnh, sau đó thử tự nhớ lại. Không thay đổi lịch ôn FSRS.</p></header>
    {userId&&<GuidedHistory userId={userId} sources={sources}/>}
    <form action="/vocab/guided" method="get" className="space-y-5 rounded-xl border border-border-default bg-white p-4 sm:p-6">
      <input type="hidden" name="start" value="1"/>
      <div className="space-y-2"><label htmlFor="guided-source" className="block font-semibold">Nguồn học</label><select id="guided-source" name="source" value={source} onChange={e=>{setSource(e.target.value);setTopic("");}} className={field}>{sources.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><p className="text-sm text-text-secondary">{source==="saved"?"Chỉ chọn thẻ có trạng thái New và chưa có lượt ôn.":"Học thử từ thư viện; không tự nạp từ vào sổ và không biết từ nào bạn đã nhớ."}</p></div>
      <div className="space-y-2"><label htmlFor="guided-topic" className="block font-semibold">Chủ đề</label><select id="guided-topic" name="topic" value={topic} onChange={e=>setTopic(e.target.value)} className={field}><option value="">Tất cả chủ đề</option>{topics.map(t=><option key={t.name} value={t.name}>{t.name} ({t.count})</option>)}</select></div>
      <fieldset className="space-y-2"><legend className="font-semibold">Số từ tối đa</legend><div className="grid grid-cols-3 gap-2">{GUIDED_SIZES.map(n=><label key={n} className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border font-semibold ${size===n?"border-primary bg-primary-subtle text-primary":"border-[#8190A6]"}`}><input type="radio" name="size" value={n} checked={size===n} onChange={()=>setSize(n)}/>{n} từ</label>)}</div></fieldset>
      <div className="rounded-lg border-l-4 border-primary bg-bg-muted p-3 text-sm text-text-secondary"><span className="font-semibold text-text-primary">{count} mục trong phạm vi.</span> Phiên học lấy tối đa {size} từ khác nhau; có thể ít hơn nếu trùng hoặc thiếu nội dung.</div>
      <Button type="submit" variant="primary" size="cta" disabled={!count} className="w-full">Bắt đầu học <ArrowRight size={18} aria-hidden/></Button>
      {!count&&<p role="status" className="text-sm text-text-secondary">Không có mục phù hợp. Hãy chọn nguồn khác hoặc <Link href="/vocab" className="text-primary underline">quay về sổ từ</Link>.</p>}
    </form>
    <p className="text-xs text-text-secondary">{userId?"Tiến độ được lưu trên trình duyệt này theo tài khoản, không đồng bộ đám mây. Không lưu câu trả lời đã gõ.":"Kết quả chỉ tồn tại trong phiên hiện tại."}</p>
  </section>;
}
function GuidedHistory({userId,sources}:{userId:string;sources:Source[]}){
  const key=guidedStorageKey(userId);
  const allRecords=useGuidedCheckpoints(key);
  const records=allRecords.filter(r=>sources.some(s=>s.id===new URLSearchParams(r.href.split("?")[1]).get("source")));
  const [confirm,setConfirm]=useState(false);
  const [error,setError]=useState(false);
  const active=records.find(r=>!r.completed);
  const completed=records.filter(r=>r.completed);
  const label=(href:string)=>{const p=new URLSearchParams(href.split("?")[1]);return `${sources.find(s=>s.id===p.get("source"))?.name||"Bài học"} · ${p.get("topic")||"Tất cả chủ đề"} · Nhóm ${p.get("page")}`;};
  if(!allRecords.length&&!error)return null;
  return <section aria-label="Tiến độ trên thiết bị này" className="space-y-3 rounded-xl border border-border-default bg-white p-4">
    <h2 className="font-bold">Tiếp tục học</h2>
    {active&&<><p className="break-words text-sm text-text-secondary">{label(active.href)}</p><Link href={active.href} className={buttonVariants({variant:"secondary",className:"w-full"})}>Tiếp tục phiên đang dở <ArrowRight size={18} aria-hidden/></Link></>}
    {completed.length>0&&<details className="border-t border-border-default pt-2"><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">Nhóm đã hoàn thành gần đây ({completed.length})</summary><ul className="divide-y divide-border-default">{completed.map(r=><li key={r.href} className="py-2"><Link href={r.href} className="block min-h-11 break-words text-sm font-semibold text-primary">{label(r.href)}</Link><p className="text-xs text-text-secondary">Gõ đúng lượt đầu: {r.correct}/{r.count}</p></li>)}</ul></details>}
    {confirm?<div className="space-y-2"><p className="text-sm">Xóa toàn bộ tiến độ học từ mới của tài khoản này trên trình duyệt?</p><div className="flex flex-wrap gap-2"><Button onClick={()=>setConfirm(false)}>Hủy</Button><Button variant="destructive" onClick={()=>{setError(!clearGuidedCheckpoints(key));setConfirm(false);}}>Xác nhận xóa</Button></div></div>:<Button variant="ghost" onClick={()=>setConfirm(true)}>Xóa tiến độ trên thiết bị</Button>}
    {error&&<p role="alert" className="text-sm">Không thể xóa tiến độ. Hãy kiểm tra quyền lưu trữ trình duyệt.</p>}
  </section>;
}
const phases=[{id:"learn",label:"Khám phá"},{id:"meaning",label:"Nhớ nghĩa"},{id:"recall",label:"Nhớ từ"}] as const;
type GuidedProps={words:GuidedWord[];sourceName:string;preview:boolean;batchInfo?:{page:number;pages:number;total:number;offset:number};nextHref?:string;persistence?:{userId:string;href:string;fingerprint:string}};
export function GuidedVocabulary(props:GuidedProps){
  const ready=useClientReady();
  if(props.persistence&&!ready)return <p role="status" className="p-4 text-sm text-text-secondary">Đang khôi phục bài học…</p>;
  return <GuidedSession {...props}/>;
}
function GuidedSession({words,sourceName,preview,batchInfo,nextHref,persistence}:GuidedProps){
  const storageKey=persistence?guidedStorageKey(persistence.userId):undefined;
  const [restored]=useState(()=>persistence&&storageKey?restoreGuidedCheckpoint(readGuidedCheckpoints(storageKey),persistence.href,persistence.fingerprint,words):null);
  const [state,setState]=useState(()=>restored?.state||initialGuidedState);
  const events=useRef<CheckpointEvent[]>(restored?.events||[]);
  const [storageFailed,setStorageFailed]=useState(false);
  const [wasRestored,setWasRestored]=useState(Boolean(restored));
  const [staleCheckpoint]=useState(()=>Boolean(persistence&&storageKey&&!restored&&readGuidedCheckpoints(storageKey).some(r=>r.href===persistence.href)));
  const [confirmReset,setConfirmReset]=useState(false);
  const [restoredFeedback,setRestoredFeedback]=useState(Boolean(restored?.state.revealed));
  const [answer,setAnswer]=useState("");
  const heading=useRef<HTMLHeadingElement>(null);
  const mounted=useRef(false);
  useEffect(()=>{if(mounted.current)heading.current?.focus();else mounted.current=true;},[state.phase,state.index]);
  function send(event:GuidedEvent){
    const next=guidedTransition(state,event,words);if(next===state)return;
    const current=words[guidedWordIndex(state,words)];
    if(current&&persistence&&storageKey){
      events.current=[...events.current,encodeGuidedEvent(event,current)];
      setStorageFailed(!writeGuidedCheckpoint(storageKey,{href:persistence.href,fingerprint:persistence.fingerprint,events:events.current,updatedAt:Date.now(),completed:next.phase==="summary"||next.phase==="retry",count:words.length,correct:next.recallCorrect.filter(Boolean).length}));
    }
    if(next.phase!==state.phase||next.index!==state.index||event.type==="skip")setAnswer("");
    setRestoredFeedback(false);setState(next);
  }
  function restart(){
    if(persistence&&storageKey&&!clearGuidedCheckpoints(storageKey,persistence.href)){setStorageFailed(true);setConfirmReset(false);return;}
    events.current=[];setAnswer("");setState(initialGuidedState);setRestoredFeedback(false);setConfirmReset(false);setStorageFailed(false);setWasRestored(false);
  }
  const currentIndex=guidedWordIndex(state,words);
  const order=guidedOrder(state,words);
  const word=words[currentIndex];
  if(!word)return <section className="mx-auto max-w-lg space-y-4 p-4"><h1 className="text-2xl font-bold">Không có từ phù hợp</h1><Link href="/vocab/guided" className={buttonVariants({variant:"primary",size:"cta"})}>Chọn bài học khác</Link></section>;
  const done=state.phase==="summary";
  const phaseIndex=phases.findIndex(p=>p.id===state.phase);
  const retrying=state.phase==="retry";
  const progress=done||retrying?words.length*3:phaseIndex*words.length+state.index;
  const remaining=guidedNeedsRetry(state);
  const attemptCorrect=retrying?state.retryCorrect[currentIndex]:state.recallCorrect[currentIndex];
  return <section className="studio-vocabulary mx-auto max-w-3xl space-y-4 pb-12">
    <div className="flex flex-wrap items-center justify-between gap-2"><Link href="/vocab/guided" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-secondary"><ArrowLeft size={18} aria-hidden/> Đổi bài học</Link><span className="text-xs text-text-secondary">{preview?"Học thử thư viện":"Thẻ chưa ôn"} · Không ghi FSRS</span></div>
    {persistence&&<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary"><span role="status">{storageFailed?"Không thể lưu trên trình duyệt. Bạn vẫn có thể học.":wasRestored?"Đã khôi phục tiến độ · lưu trên thiết bị":staleCheckpoint?"Học liệu hoặc bản lưu đã thay đổi; bắt đầu lại nhóm này.":"Tự lưu tiến độ trên thiết bị"}</span>{confirmReset?<div className="flex flex-wrap items-center gap-2"><span>Học lại từ đầu?</span><Button variant="ghost" onClick={()=>setConfirmReset(false)}>Hủy</Button><Button variant="destructive" onClick={restart}>Xác nhận</Button></div>:<Button variant="ghost" onClick={()=>setConfirmReset(true)}>Học lại từ đầu</Button>}</div>}
    <header className="space-y-2"><p className="text-xs font-mono uppercase tracking-wider text-primary">{sourceName}</p><h1 className="text-2xl font-bold tracking-tight">Học từ mới có hướng dẫn</h1>{batchInfo&&<p className="text-sm text-text-secondary">Nhóm {batchInfo.page}/{batchInfo.pages} · Mục {batchInfo.offset+1}–{batchInfo.offset+words.length}/{batchInfo.total}</p>}<div role="progressbar" aria-label="Tiến độ phiên học" aria-valuemin={0} aria-valuemax={words.length*3} aria-valuenow={progress} className="h-2 overflow-hidden rounded-full bg-bg-muted"><div className="h-full bg-primary" style={{width:`${progress/(words.length*3)*100}%`}}/></div><div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold">{phases.map((p,i)=><span key={p.id} aria-current={p.id===state.phase?"step":undefined} className={i===phaseIndex?"text-primary":done||retrying||i<phaseIndex?"text-text-primary":"text-text-secondary"}>{done||retrying||i<phaseIndex?"✓ ":""}{i+1}. {p.label}</span>)}</div></header>
    {done?<article className="space-y-5 rounded-xl border border-border-default bg-white p-5 sm:p-8">
      <h2 tabIndex={-1} ref={heading} className="text-2xl font-bold">Hoàn thành buổi học</h2>
      <div className="grid grid-cols-2 gap-3"><div className="rounded-lg bg-bg-muted p-3"><p className="text-sm">Đã khám phá</p><p className="text-3xl font-bold tabular-nums">{words.length}</p></div><div className="rounded-lg bg-bg-muted p-3"><p className="text-sm">Gõ đúng không trợ giúp</p><p className="text-3xl font-bold tabular-nums">{state.recallCorrect.filter(Boolean).length}/{words.length}</p></div></div>
      <p className="text-sm text-text-secondary">Tự báo nhớ nghĩa: {state.meaningKnown.filter(Boolean).length}/{words.length}. Điểm gõ đúng ở trên chỉ tính lượt đầu. Đây là kết quả tức thời, không phải mức độ ghi nhớ dài hạn.</p>{state.retryOrder.length>0&&<p role="status" className="rounded-lg bg-bg-muted p-3 text-sm">Luyện lại: {state.retryCorrect.filter(Boolean).length}/{state.retryOrder.length} từ gõ đúng · Còn {remaining.length} từ cần luyện thêm.</p>}
      <ul className="divide-y divide-border-default">{words.map((w,i)=><li key={w.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3"><span><strong lang="en">{w.word}</strong><span className="ml-2 text-sm text-text-secondary">{w.meaning}</span></span><span className="text-sm">{state.recallCorrect[i]?"Đúng lượt đầu":state.retryCorrect[i]?"Đúng khi luyện lại":"Cần luyện thêm"}</span></li>)}</ul>
      {remaining.length>0&&!state.retryOrder.length?<><Button variant="primary" size="cta" className="w-full" onClick={()=>send({type:"retry"})}>Luyện lại {remaining.length} từ chưa gõ đúng</Button><Link href={nextHref||"/vocab/guided"} className={buttonVariants({variant:"secondary",className:"w-full"})}>{nextHref?"Bỏ qua · Nhóm tiếp theo":"Chọn bài học tiếp"}</Link></>:<Link href={nextHref||"/vocab/guided"} className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>{nextHref?"Học nhóm tiếp theo":"Chọn bài học tiếp"}</Link>}
    </article>:<article className="space-y-5 rounded-xl border border-border-default border-l-4 border-l-primary bg-white p-4 sm:p-7">
      <div className="flex flex-wrap justify-between gap-2 text-xs font-mono text-text-secondary"><span>{word.topic}</span><span>{retrying?"Luyện lại":"Từ"} {state.index+1}/{order.length}</span></div>
      {state.phase==="learn"?<>
        <GuidedWordContent word={word} headingRef={heading}/>
        <Button variant="primary" size="cta" className="w-full" onClick={()=>send({type:"advance"})}>{state.index===words.length-1?"Bắt đầu nhớ nghĩa":"Từ tiếp theo"} <ArrowRight size={18} aria-hidden/></Button>
      </>:state.phase==="meaning"?<>
        <h2 tabIndex={-1} ref={heading} className="text-xl font-bold">Bạn nhớ nghĩa của từ này không?</h2><p lang="en" className="break-words text-3xl font-extrabold text-primary">{word.word}</p><p className="text-sm text-text-secondary">Tự nói hoặc nghĩ nghĩa trước khi xem đáp án.</p>
        {state.revealed?<><div role="status" className="rounded-lg bg-bg-muted p-4 text-lg font-semibold">{word.meaning}</div><p className="text-sm">Bạn có nhớ đúng trước khi mở đáp án?</p><div className="grid grid-cols-2 gap-2"><Button variant="secondary" onClick={()=>send({type:"meaning",known:false})}>Chưa nhớ</Button><Button variant="primary" onClick={()=>send({type:"meaning",known:true})}>Đã nhớ <Check size={18} aria-hidden/></Button></div></>:<Button variant="primary" size="cta" className="w-full" onClick={()=>send({type:"reveal"})}><Eye size={18} aria-hidden/> Hiện nghĩa</Button>}
      </>:<>
        <h2 tabIndex={-1} ref={heading} className="text-xl font-bold">{retrying?"Luyện lại từ chưa nhớ":"Gõ từ tiếng Anh"}</h2><p className="text-xl font-semibold">{word.meaning}</p>{word.pos&&<p className="text-sm text-text-secondary">Từ loại: {word.pos}</p>}
        <form className="space-y-3" onSubmit={e=>{e.preventDefault();send({type:"recall",answer});}}>
          <label htmlFor="guided-recall" className="block text-sm font-semibold">Câu trả lời của bạn</label><input id="guided-recall" autoComplete="off" autoCapitalize="none" spellCheck={false} value={answer} disabled={state.revealed} onChange={e=>setAnswer(e.target.value)} className={field}/>
          {state.revealed?<><GuidedRecallFeedback word={word} answer={answer} correct={attemptCorrect===true} restored={restoredFeedback}/><Button type="button" variant="primary" size="cta" className="w-full" onClick={()=>send({type:"advance"})}>{state.index===order.length-1?"Xem tổng kết":"Tiếp tục"}</Button></>:<div className="flex flex-wrap gap-2"><Button type="submit" variant="primary" size="cta" disabled={!normalizeRecall(answer)} className="flex-1">Kiểm tra</Button><Button type="button" onClick={()=>send({type:"skip"})}>Chưa nhớ</Button></div>}
        </form>
      </>}
    </article>}
    <p className="text-xs text-text-secondary">{persistence?"Tiến độ cục bộ · không đồng bộ máy khác, không thay đổi lịch ôn.":"Phiên luyện tập tạm thời · không lưu điểm hay thay đổi lịch ôn."}</p>
  </section>;
}

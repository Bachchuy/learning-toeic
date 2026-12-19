"use client";

import {useState,useRef} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,BookOpen,CheckCircle2,Images,ScanEye,Shuffle,Columns2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {StudyIllustration,type StudyScene} from "@/components/ui/study-illustration";
import {FactoryIllustration,type FactoryScene} from "@/components/ui/factory-illustration";
import type {VocabAsset} from "../lib/vocab-asset-catalog";
import {VISUAL_GROUPS,VISUAL_MODES,visualPool,createVisualRound,recallMatches,visualPairs,type VisualMode,type VisualScope,type VisualQuestion} from "../lib/visual-learning";

const modeIcons={matching:Images,explorer:BookOpen,recall:ScanEye,comparison:Columns2};
const focusStyle="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary-default)]";
function Art({asset}:{asset:VocabAsset}){
  // The description is an equivalent textual clue, including for screen-reader learners.
  return asset.kind==="studio"?<StudyIllustration scene={asset.scene as StudyScene} label={asset.label}/>:<FactoryIllustration scene={asset.scene as FactoryScene} label={asset.label}/>;
}
function Meaning({asset}:{asset:VocabAsset}){
  return <div className="space-y-1"><p lang="en" className="break-words text-xl font-bold text-text-primary">{asset.word}</p><p className="break-words text-sm leading-relaxed text-text-secondary">{asset.meaning}</p></div>;
}
function Panel({children}:{children:React.ReactNode}){
  return <section className="min-w-0 space-y-4 rounded-2xl border border-border-default bg-white p-3 sm:p-6">{children}</section>;
}
export function VisualLearningStudio({includeIT=false}:{includeIT?:boolean}){
  const [mode,setMode]=useState<VisualMode>("matching");
  const [scope,setScope]=useState<VisualScope>("all");
  const [round,setRound]=useState<VisualQuestion[]>([]);
  const [index,setIndex]=useState(0);
  const [selected,setSelected]=useState<string|null>(null);
  const [input,setInput]=useState("");
  const [feedback,setFeedback]=useState<"correct"|"incorrect"|"revealed"|null>(null);
  const [correct,setCorrect]=useState(0);
  const [finished,setFinished]=useState(false);
  const [explorePage,setExplorePage]=useState(0);
  const [opened,setOpened]=useState<string[]>([]);
  const [pairIndex,setPairIndex]=useState(0);
  const headingRef=useRef<HTMLHeadingElement>(null);
  const pool=visualPool(scope,includeIT);
  const pairs=visualPairs(pool);
  const activeScope=VISUAL_GROUPS.find(g=>g.id===scope)?.label;
  const activeMode=VISUAL_MODES.find(m=>m.id===mode)!;
  const current=round[index];
  function reset(){
    setRound([]);setIndex(0);setSelected(null);setInput("");setFeedback(null);setCorrect(0);setFinished(false);setExplorePage(0);setOpened([]);setPairIndex(0);
  }
  function changeMode(value:VisualMode){reset();setMode(value);}
  function changeScope(value:VisualScope){reset();setScope(value);}
  function start(){reset();setRound(createVisualRound(pool));}
  function check(){
    if(!current||feedback)return;
    const answer=mode==="matching"?selected===current.target.scene:recallMatches(input,current.target.word);
    setFeedback(answer?"correct":"incorrect");if(answer)setCorrect(c=>c+1);
  }
  function next(){
    if(!feedback)return;
    if(index+1>=round.length){setFinished(true);}
    else{setIndex(i=>i+1);setSelected(null);setInput("");setFeedback(null);}
    requestAnimationFrame(()=>headingRef.current?.focus());
  }
  const canStart=mode==="matching"?pool.length>=2:pool.length>0;
  const exploring=pool.slice(explorePage*8,explorePage*8+8);
  const pair=pairs[pairIndex];
  return <div className="studio-vocabulary mx-auto max-w-5xl space-y-5 pb-16">
    <header className="space-y-2">
      <Link href="/vocab" className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold studio-accent underline underline-offset-4 ${focusStyle}`}><ArrowLeft size={16} aria-hidden="true"/> Sổ từ vựng</Link>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-bold tracking-wide studio-accent">VISUAL LEARNING STUDIO</p>
        <span className="rounded-full bg-[var(--studio-tint)] px-3 py-1 text-xs font-semibold studio-accent">{visualPool("all",includeIT).length} hình có sẵn</span>
      </div>
      <h1 className="text-2xl font-extrabold tracking-tight text-text-primary sm:text-4xl">Nhìn hình, nhớ từ</h1>
      <p className="text-sm leading-relaxed text-text-secondary">Bốn cách học bằng tranh. Kết quả chỉ dùng trong phiên này, không ghi lịch sử hay thay đổi FSRS.</p>
      <Link href="/vocab/visual/journey" className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-input bg-white px-3 py-2 text-sm font-semibold studio-accent ${focusStyle}`}>Thử hành trình học bằng hình <ArrowRight size={16} aria-hidden="true"/></Link>
    </header>
    <div className="grid gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside aria-label="Chọn chế độ và bối cảnh" className="space-y-3">
        <div role="group" aria-label="Chế độ học" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {VISUAL_MODES.map(m=>{const Icon=modeIcons[m.id];return <button key={m.id} type="button" aria-pressed={mode===m.id} onClick={()=>changeMode(m.id)} className={`min-h-16 min-w-0 rounded-xl border p-2.5 text-left text-sm font-semibold lg:p-3 ${focusStyle} ${mode===m.id?"border-[var(--studio-accent)] bg-[var(--studio-tint)] studio-accent":"border-border-input bg-white text-text-primary"}`}><span className="flex items-center gap-2"><Icon className="size-5 shrink-0 studio-accent" aria-hidden="true"/><span>{m.title}</span></span>{mode===m.id&&<span className="mt-1 hidden text-xs font-medium lg:block">Đang chọn</span>}</button>})}
        </div>
        <label htmlFor="visual-scope" className="block text-sm font-semibold text-text-primary">Bối cảnh</label>
        <select id="visual-scope" value={scope} onChange={e=>changeScope(e.target.value as VisualScope)} className={`min-h-12 w-full rounded-xl border border-border-input bg-white px-3 text-base text-text-primary ${focusStyle}`}>
          {VISUAL_GROUPS.filter(g=>visualPool(g.id,includeIT).length>0).map(g=><option key={g.id} value={g.id}>{g.label} ({visualPool(g.id,includeIT).length})</option>)}
        </select>
        <p className="text-xs text-text-secondary">Đổi chế độ hoặc bối cảnh sẽ bắt đầu lại phiên.</p>
      </aside>
      <div className="min-w-0 space-y-4">
        <Panel>
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold text-text-primary">{activeMode.title}</h2><p className="mt-1 text-sm text-text-secondary">{activeMode.description}</p></div><span className="font-mono text-xs font-semibold studio-accent">{activeScope} · {pool.length} hình</span></div>
          {mode==="explorer"?<>
            <p className="text-sm text-text-secondary">Chạm hình để hiện từ và nghĩa. Đây là bộ tranh theo chủ đề, không phải một cảnh liên tục.</p>
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
              {exploring.map(a=>{const open=opened.includes(a.scene);return <button key={a.scene} type="button" aria-expanded={open} onClick={()=>setOpened(prev=>open?prev.filter(x=>x!==a.scene):[...prev,a.scene])} className={`min-w-0 rounded-xl border border-border-input bg-bg-page p-2 text-left sm:p-3 ${focusStyle}`}><Art asset={a}/>{open?<Meaning asset={a}/>:<span className="mt-2 block text-center text-sm font-semibold studio-accent">Mở từ</span>}</button>})}
            </div>
            {pool.length===0?<p role="status">Chưa có hình trong bối cảnh này.</p>:<div className="flex items-center justify-between gap-2"><Button disabled={explorePage===0} onClick={()=>setExplorePage(p=>p-1)}>Trước</Button><span className="text-xs tabular-nums text-text-secondary">{explorePage+1}/{Math.ceil(pool.length/8)}</span><Button variant="primary" disabled={(explorePage+1)*8>=pool.length} onClick={()=>setExplorePage(p=>p+1)}>Tiếp</Button></div>}
          </>:mode==="comparison"?<>
            {pair?<><div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{[pair.left,pair.right].map(a=><article key={a.scene} className="min-w-0 space-y-2 rounded-xl border border-border-default bg-bg-page p-3"><Art asset={a}/><Meaning asset={a}/></article>)}</div>
              <p className="rounded-xl bg-[var(--studio-tint)] p-3 text-sm leading-relaxed text-text-primary"><strong>Điểm phân biệt:</strong> {pair.distinction}</p>
              <div className="flex items-center justify-between gap-2"><Button disabled={pairIndex===0} onClick={()=>setPairIndex(i=>i-1)}>Trước</Button><span className="text-xs tabular-nums text-text-secondary">{pairIndex+1}/{pairs.length} cặp</span><Button variant="primary" disabled={pairIndex===pairs.length-1} onClick={()=>setPairIndex(i=>i+1)}>Cặp tiếp</Button></div></>:<div className="space-y-3"><p role="status">Chưa có cặp đối chiếu trong chủ đề này.</p><Button variant="primary" onClick={()=>changeScope("all")}>Xem tất cả cặp</Button></div>}
          </>:finished?<div className="space-y-4 text-center">
            <CheckCircle2 className="mx-auto size-12 studio-accent" aria-hidden="true"/><h3 className="text-2xl font-bold">Hoàn thành phiên</h3><p className="font-mono text-3xl font-bold studio-accent tabular-nums">{correct}/{round.length}</p><p className="text-sm text-text-secondary">Số câu đúng lần kiểm tra đầu tiên. Câu mở đáp án không tính đúng. Không phải điểm TOEIC.</p><Button variant="primary" size="cta" onClick={start}>Luyện phiên mới</Button>
          </div>:!current?<div className="space-y-4">
            {pool[0]&&<div className="mx-auto max-w-md"><Art asset={pool[0]}/></div>}
            <p className="text-sm text-text-secondary">{canStart?`Tối đa 8 câu mỗi phiên · không giới hạn thời gian.`: "Chưa đủ hình đ�� luyện ở chế độ này. Hãy chọn bối cảnh khác."}</p>
            <Button variant="primary" size="cta" disabled={!canStart} onClick={start}><Shuffle size={18} aria-hidden="true"/> Bắt đầu luyện</Button>
          </div>:<>
            <div className="space-y-2"><div className="flex justify-between text-xs font-medium text-text-secondary"><span>Câu {index+1}/{round.length}</span><span>Đúng {correct}</span></div><div role="progressbar" aria-label="Tiến độ phiên" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={index+(feedback?1:0)} className="h-2 overflow-hidden rounded-full bg-bg-muted"><div className="h-full rounded-full bg-[var(--studio-accent)]" style={{width:`${(index+(feedback?1:0))/round.length*100}%`}}/></div></div>
            {mode==="matching"?<><p lang="en" className="break-words text-center text-2xl font-bold text-text-primary sm:text-3xl">{current.target.word}</p>
              <div role="group" aria-label="Chọn hình" className="grid grid-cols-2 gap-2 sm:gap-3">
                {current.choices.map((a,i)=>{const chosen=selected===a.scene,isAnswer=!!feedback&&a.scene===current.target.scene;return <button key={a.scene} type="button" disabled={!!feedback} aria-pressed={chosen} onClick={()=>setSelected(a.scene)} className={`min-w-0 rounded-xl border-2 p-2 text-left sm:p-3 ${focusStyle} ${isAnswer||chosen?"border-[var(--studio-accent)] bg-[var(--studio-tint)]":"border-border-input bg-white"}`}><Art asset={a}/><span className="mt-1 block text-center text-xs font-semibold text-text-primary">{isAnswer?"Đáp án đúng":feedback&&chosen?"Bạn chọn (sai)":chosen?"Đã chọn":`Hình ${i+1}`}</span></button>})}
              </div></>:<div className="space-y-3"><div className="mx-auto max-w-md"><Art asset={current.target}/></div><form onSubmit={e=>{e.preventDefault();if(input.trim())check();}} className="space-y-2"><label htmlFor="visual-answer" className="block text-sm font-semibold">Từ tiếng Anh là gì?</label><input id="visual-answer" value={input} onChange={e=>setInput(e.target.value)} disabled={!!feedback} autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={150} className={`min-h-12 w-full rounded-xl border border-border-input bg-white px-3 text-base text-text-primary ${focusStyle}`} placeholder="Gõ từ hoặc cụm từ"/></form></div>}
            {feedback?<div role="status" className="space-y-2 rounded-xl border border-border-default bg-bg-page p-3"><p className="font-bold text-text-primary">{feedback==="correct"?"Chính xác!":feedback==="incorrect"?"Chưa đúng — xem lại từ":"Đáp án để tự đối chiếu"}</p><Meaning asset={current.target}/></div>:<p className="text-xs text-text-secondary">Hình và mô tả thay thế là gợi ý học tập. Một số tranh có chữ minh họa.</p>}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {feedback?<><Button onClick={start}>Làm lại phiên</Button><Button variant="primary" size="cta" onClick={next}>{index+1===round.length?"Xem kết quả":"Câu tiếp"}<ArrowRight size={16} aria-hidden="true"/></Button></>:<><Button onClick={()=>setFeedback("revealed")}>Xem đáp án</Button><Button variant="primary" size="cta" disabled={mode==="matching"?!selected:!input.trim()} onClick={check}>Kiểm tra</Button></>}
            </div>
          </>}
        </Panel>
        <p className="text-xs leading-relaxed text-text-secondary">Học liệu minh họa theo nét nghĩa đã đối chiếu. Luyện tập độc lập với sổ cá nhân; <Link href="/vocab" className="font-semibold studio-accent underline underline-offset-2">về sổ từ</Link> để ôn theo FSRS.</p>
      </div>
    </div>
  </div>;
}

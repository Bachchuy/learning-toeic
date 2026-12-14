"use client";
import {useState,useRef} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,CheckCircle2,MapPin} from "lucide-react";
import {Button} from "@/components/ui/button";
import {StudyIllustration,type StudyScene} from "@/components/ui/study-illustration";
import {FactoryIllustration,type FactoryScene} from "@/components/ui/factory-illustration";
import type {VocabAsset} from "../lib/vocab-asset-catalog";
import {JOURNEYS,getJourney,sceneAsset,sentence,assemblyCorrect,chunkBank,type JourneyId,type GrammarForm,type JourneyStage} from "../lib/visual-journey";
import {recallMatches} from "../lib/visual-learning";
import {JourneyScene} from "./journey-scene";

const focus="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary-default)]";
const stages:readonly {id:JourneyStage;label:string}[]=[{id:"explore",label:"Khám phá"},{id:"grammar",label:"Ghép câu"},{id:"recall",label:"Nhớ từ"},{id:"done",label:"Hoàn thành"}];
function Art({asset}:{asset:VocabAsset}){
  return asset.kind==="studio"?<StudyIllustration scene={asset.scene as StudyScene} label={asset.label}/>:<FactoryIllustration scene={asset.scene as FactoryScene} label={asset.label}/>;
}
export function VisualJourney(){
  const [journeyId,setJourneyId]=useState<JourneyId>("office");
  const [stage,setStage]=useState<JourneyStage>("explore");
  const [visited,setVisited]=useState<string[]>([]);
  const [active,setActive]=useState<string|null>(null);
  const [form,setForm]=useState<GrammarForm>("affirmative");
  const [assembled,setAssembled]=useState<string[]>([]);
  const [grammarFeedback,setGrammarFeedback]=useState<"correct"|"incorrect"|null>(null);
  const [solved,setSolved]=useState<GrammarForm[]>([]);
  const [recallIndex,setRecallIndex]=useState(0);
  const [answer,setAnswer]=useState("");
  const [recallFeedback,setRecallFeedback]=useState<"correct"|"incorrect"|"reveal"|null>(null);
  const [correct,setCorrect]=useState(0);
  const heading=useRef<HTMLHeadingElement>(null);
  const journey=getJourney(journeyId),grammar=journey.grammar,chunks=grammar[form];
  const assets=journey.hotspots.flatMap(h=>{const a=sceneAsset(h.scene);return a?[a]:[]});
  const current=assets[recallIndex],selected=active?sceneAsset(active):undefined;
  const index=stages.findIndex(s=>s.id===stage);
  function move(next:JourneyStage){setStage(next);requestAnimationFrame(()=>heading.current?.focus());}
  function reset(id:JourneyId){setJourneyId(id);setVisited([]);setActive(null);setForm("affirmative");setAssembled([]);setGrammarFeedback(null);setSolved([]);setRecallIndex(0);setAnswer("");setRecallFeedback(null);setCorrect(0);move("explore");}
  function visit(scene:string){setActive(scene);setVisited(old=>old.includes(scene)?old:[...old,scene]);}
  function switchForm(next:GrammarForm){setForm(next);setAssembled([]);setGrammarFeedback(null);}
  function add(id:string){if(!chunks.some(c=>c.id===id))return;setAssembled(old=>old.includes(id)?old:[...old,id]);setGrammarFeedback(null);}
  function remove(id:string){setAssembled(old=>old.filter(x=>x!==id));setGrammarFeedback(null);}
  function checkGrammar(){const right=assemblyCorrect(chunks,assembled);setGrammarFeedback(right?"correct":"incorrect");if(right)setSolved(old=>old.includes(form)?old:[...old,form]);}
  function checkRecall(){if(!current||recallFeedback||!answer.trim())return;const right=recallMatches(answer,current.word);setRecallFeedback(right?"correct":"incorrect");if(right)setCorrect(old=>old+1);}
  function nextRecall(){if(!recallFeedback)return;if(recallIndex+1===assets.length)move("done");else{setRecallIndex(i=>i+1);setAnswer("");setRecallFeedback(null);requestAnimationFrame(()=>heading.current?.focus());}}
  return <div className="studio-vocabulary mx-auto max-w-4xl space-y-4 pb-16">
    <header className="space-y-2">
      <Link href="/vocab/visual" className={`inline-flex min-h-11 items-center gap-2 text-sm font-semibold studio-accent underline underline-offset-4 ${focus}`}><ArrowLeft size={16} aria-hidden="true"/> Visual Studio</Link>
      <p className="font-mono text-xs font-bold studio-accent">VISUAL LEARNING JOURNEY</p>
      <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">Một hành trình, ba nhiệm vụ</h1>
      <p className="text-sm text-text-secondary">Khám phá bối cảnh, ghép câu rồi tự nhớ từ. Tiến độ chỉ tồn tại trong phiên này.</p>
    </header>
    <label htmlFor="journey-select" className="block text-sm font-bold">Chọn hành trình</label>
    <select id="journey-select" className={`min-h-12 w-full rounded-xl border border-border-input bg-white px-3 text-base ${focus}`} value={journeyId} onChange={e=>reset(e.target.value as JourneyId)}>{JOURNEYS.map(j=><option key={j.id} value={j.id}>{j.title}</option>)}</select>
    <p className="text-xs text-text-secondary">Đổi hành trình sẽ bắt đầu lại từ đầu.</p>
    <ol aria-label="Tiến độ hành trình" className="grid grid-cols-3 gap-2">{stages.slice(0,3).map((s,i)=><li key={s.id} aria-current={s.id===stage?"step":undefined} className={`min-w-0 rounded-xl border p-2 text-center text-xs font-semibold sm:p-3 sm:text-sm ${i<=index?"border-[var(--studio-accent)] bg-[var(--studio-tint)] studio-accent":"border-border-default bg-white text-text-secondary"}`}><span className="block font-mono">{i<index?"✓":i+1}</span>{s.label}</li>)}</ol>
    <section className="min-w-0 space-y-4 rounded-2xl border border-border-default bg-white p-3 sm:p-6">
    {stage==="explore"?<>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">{journey.title}</h2>
      <p className="text-sm text-text-secondary">{journey.description} Chọn bốn điểm trên hình.</p>
      <div className="relative">
        <JourneyScene scene={journeyId}/>
        {journey.hotspots.map((h,i)=><button key={h.scene} type="button" aria-label={`Điểm ${i+1}: ${h.clue}`} aria-pressed={active===h.scene} onClick={()=>visit(h.scene)} style={{left:h.x+"%",top:h.y+"%"}} className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-transparent ${focus}`}><span className="grid size-8 place-items-center rounded-full border-2 border-white bg-[var(--studio-accent)] text-sm font-bold text-white shadow-md">{visited.includes(h.scene)?"✓":i+1}</span></button>)}
      </div>
      <div role="group" aria-label="Danh sách điểm khám phá" className="grid grid-cols-2 gap-2">
        {journey.hotspots.map((h,i)=><Button key={h.scene} aria-pressed={active===h.scene} className="h-auto min-h-11 min-w-0 whitespace-normal text-left text-sm" onClick={()=>visit(h.scene)}>{visited.includes(h.scene)?"✓":i+1} · {h.clue}</Button>)}
      </div>
      {selected?<div role="status" className="grid gap-3 rounded-xl bg-[var(--studio-tint)] p-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:items-center"><Art asset={selected}/><div><p lang="en" className="break-words text-2xl font-bold studio-accent">{selected.word}</p><p className="break-words text-sm text-text-primary">{selected.label}</p></div></div>:<p className="rounded-xl bg-bg-page p-3 text-sm text-text-secondary"><MapPin className="mr-1 inline size-4" aria-hidden="true"/> Chạm một điểm để mở từ và chú thích tranh.</p>}
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold tabular-nums studio-accent">{visited.length}/{journey.hotspots.length} điểm</span><Button variant="primary" size="cta" disabled={visited.length!==journey.hotspots.length||assets.length!==journey.hotspots.length} onClick={()=>move("grammar")}>Sang ghép câu <ArrowRight size={16} aria-hidden="true"/></Button></div>
    </>:stage==="grammar"?<>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">{grammar.title} · Ghép câu</h2>
      <p className="text-sm text-text-secondary">Chạm hoặc kéo từng cụm vào vùng ghép câu theo trật tự. Chạm cụm đã đặt để bỏ ra. Câu gốc lấy từ bài Thì động từ.</p>
      <div role="group" aria-label="Dạng câu" className="grid grid-cols-2 gap-2">{(["affirmative","negative"] as const).map(f=><button key={f} aria-pressed={form===f} type="button" className={`min-h-11 rounded-xl border p-2 text-sm font-semibold ${focus} ${form===f?"border-[var(--studio-accent)] bg-[var(--studio-tint)] studio-accent":"border-border-input bg-white"}`} onClick={()=>switchForm(f)}>{solved.includes(f)?"✓ ":""}{f==="affirmative"?"Khẳng định":"Phủ định"}</button>)}</div>
      <div role="group" aria-label="Vùng ghép câu" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.getData("text/plain"));}} className="min-h-28 space-y-2 rounded-xl border-2 border-dashed border-border-input bg-bg-page p-3">
        <p className="text-xs font-bold text-text-secondary">CÂU CỦA BẠN · {assembled.length}/{chunks.length} CỤM</p>
        <div className="flex flex-wrap gap-2">{assembled.length===0?<span className="text-sm text-text-secondary">Đặt các cụm từ tại đây</span>:assembled.map(id=>{const c=chunks.find(c=>c.id===id)!;return <Button key={id} onClick={()=>remove(id)} title="Chạm để bỏ cụm" className="h-auto min-h-11 max-w-full whitespace-normal text-left"><span><span lang="en" className="block break-words">{c.text}</span><span className="block text-xs text-text-secondary">{c.role} · Bỏ cụm</span></span></Button>})}</div>
      </div>
      <div role="group" aria-label="Các cụm từ" className="flex flex-wrap gap-2">{chunkBank(chunks).filter(c=>!assembled.includes(c.id)).map(c=><button key={c.id} type="button" draggable onDragStart={e=>{e.dataTransfer.setData("text/plain",c.id);e.dataTransfer.effectAllowed="copy";}} onClick={()=>add(c.id)} className={`min-h-11 max-w-full rounded-lg border border-border-input bg-[var(--studio-tint)] px-3 py-2 text-left font-semibold studio-accent ${focus}`} lang="en">{c.text}</button>)}</div>
      {grammarFeedback&&<div role="status" className="rounded-xl bg-bg-page p-3 text-sm"><p className="font-bold">{grammarFeedback==="correct"?"Đúng trật tự!":"Chưa đúng trật tự. Thử sắp xếp lại."}</p>{grammarFeedback==="correct"&&<p lang="en" className="mt-1 break-words">{sentence(chunks)}</p>}</div>}
      <details className="rounded-xl border border-border-default p-3"><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold studio-accent">Xem phép biến đổi câu</summary><div className="space-y-2 text-sm"><p lang="en"><strong>+</strong> {sentence(grammar.affirmative)}</p><p lang="en"><strong>−</strong> {sentence(grammar.negative)}</p><p className="text-text-secondary">{grammar.note}</p></div></details>
      <div className="flex flex-wrap items-center justify-between gap-2"><Button onClick={()=>{setAssembled([]);setGrammarFeedback(null);}}>Xếp lại</Button>{solved.length===2?<Button variant="primary" size="cta" onClick={()=>move("recall")}>Sang nhớ từ <ArrowRight size={16} aria-hidden="true"/></Button>:grammarFeedback==="correct"?<Button variant="primary" size="cta" onClick={()=>switchForm(form==="affirmative"?"negative":"affirmative")}>Thử dạng còn lại</Button>:<Button variant="primary" size="cta" disabled={assembled.length!==chunks.length} onClick={checkGrammar}>Kiểm tra câu</Button>}</div>
    </>:stage==="recall"&&current?<>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">Nhớ từ · {recallIndex+1}/{assets.length}</h2>
      <div className="mx-auto max-w-md"><Art asset={current}/></div>
      <form onSubmit={e=>{e.preventDefault();checkRecall();}} className="space-y-2"><label htmlFor="journey-answer" className="block text-sm font-semibold">Từ tiếng Anh là gì?</label><input id="journey-answer" value={answer} onChange={e=>setAnswer(e.target.value)} disabled={!!recallFeedback} autoComplete="off" spellCheck={false} maxLength={150} className={`min-h-12 w-full rounded-xl border border-border-input px-3 text-base ${focus}`}/></form>
      {recallFeedback&&<div role="status" className="space-y-1 rounded-xl bg-[var(--studio-tint)] p-3"><p className="font-bold">{recallFeedback==="correct"?"Chính xác!":recallFeedback==="incorrect"?"Chưa đúng":"Đáp án"}</p><p lang="en" className="text-xl font-bold studio-accent">{current.word}</p><p className="text-sm">{current.label}</p></div>}
      <div className="flex flex-wrap justify-between gap-2">{recallFeedback?<Button variant="primary" size="cta" onClick={nextRecall}>{recallIndex+1===assets.length?"Hoàn thành":"Từ tiếp theo"}</Button>:<><Button onClick={()=>setRecallFeedback("reveal")}>Xem đáp án</Button><Button variant="primary" size="cta" disabled={!answer.trim()} onClick={checkRecall}>Kiểm tra</Button></>}</div>
    </>:<div className="space-y-4 text-center"><CheckCircle2 className="mx-auto size-14 studio-accent" aria-hidden="true"/><h2 ref={heading} tabIndex={-1} className="text-2xl font-bold">Hoàn thành hành trình</h2><p className="text-sm text-text-secondary">{visited.length} điểm khám phá · {solved.length} dạng câu · {correct}/{assets.length} từ nhớ đúng lần đầu</p><p className="text-sm text-text-secondary">Đây là kết quả luyện tập tại chỗ, không phải điểm năng lực hoặc lịch FSRS.</p><Button variant="primary" size="cta" onClick={()=>reset(journeyId)}>Luyện lại hành trình</Button></div>}
    </section>
  </div>;
}

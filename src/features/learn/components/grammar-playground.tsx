"use client";
import {useState} from "react";
import Link from "next/link";
import type {TenseItem} from "@/core/grammarLessons";
import {TenseTimeline} from "./tense-visual";
import {JourneyScene} from "@/features/vocab/components/journey-scene";
import {MOMENTS,MOMENT_LABELS,ASPECTS,TENSE_DEMOS,SENTENCES,WORD_SLOTS,CONDITIONS,matchesAssembly,type Aspect} from "../lib/playground";
const modes=["12 thì","Ghép câu","Biến đổi từ","Câu điều kiện"] as const;
type Mode=typeof modes[number];
const btn="min-h-11 rounded-xl border border-[#C9C2E1] bg-white px-3 py-2 text-sm font-semibold text-[#17233D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]";
const active=" !border-[#6D28D9] !bg-[#F3ECFF] !text-[#5B21B6]";
const primary=btn+" !border-[#5B21B6] !bg-[#5B21B6] !text-white disabled:opacity-50";
function Choice({label,on,action}:{label:string;on:boolean;action:()=>void}){return <button type="button" aria-pressed={on} className={btn+(on?active:"")} onClick={action}>{label}</button>}
function Panel({children}:{children:React.ReactNode}){return <section className="min-w-0 space-y-4 rounded-2xl border border-[#DED5F1] bg-white p-3 sm:p-5">{children}</section>}
function Tenses({tenses}:{tenses:TenseItem[]}){
 const [moment,setMoment]=useState(1),[aspect,setAspect]=useState<Aspect>("simple"),[form,setForm]=useState<"affirmative"|"negative"|"question">("affirmative"),[translation,setTranslation]=useState(false);
 const key=MOMENTS[moment]+"_"+aspect,tense=tenses.find(t=>t.id===key),demo=TENSE_DEMOS[key];
 if(!tense||!demo)return <p>Chưa có dữ liệu minh họa.</p>;
 return <Panel><div><h2 className="text-xl font-bold">Phòng thí nghiệm 12 thì</h2><p className="text-sm text-text-secondary">Cùng một nhân viên kiểm tra hóa đơn, thay đổi thời điểm và cách nhìn hành động.</p></div>
 <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start"><div className="min-w-0 space-y-3"> <div className="rounded-xl bg-[#F3ECFF] p-3 sm:p-4"><label htmlFor="tense-moment" className="font-bold text-[#5B21B6]">Mốc tham chiếu: {MOMENT_LABELS[moment]}</label><input id="tense-moment" type="range" min={0} max={2} step={1} value={moment} aria-valuetext={MOMENT_LABELS[moment]} onChange={e=>{setMoment(Number(e.target.value));setTranslation(false)}} className="mt-2 block h-11 w-full accent-[#6D28D9]"/><div className="grid grid-cols-3 text-center text-xs text-[#475569]">{MOMENT_LABELS.map(x=><span key={x}>{x}</span>)}</div></div>
 <div role="group" aria-label="Dạng của thì" className="grid grid-cols-2 gap-2">{ASPECTS.map(a=><Choice key={a.id} label={a.label} on={a.id===aspect} action={()=>{setAspect(a.id);setTranslation(false)}}/>)}</div>
 </div> <div aria-live="polite" className="space-y-3"><h3 className="text-xl font-extrabold text-[#5B21B6]">{tense.nameVi}</h3><TenseTimeline tense={tense}/><p lang="en" className="break-words rounded-xl bg-[#F3ECFF] p-4 text-lg font-bold text-[#17233D]">{demo.en}</p><p className="text-sm text-text-secondary">{demo.context}</p>{translation&&<p className="text-sm">{demo.vi}</p>}<button type="button" aria-expanded={translation} className={btn} onClick={()=>setTranslation(v=>!v)}>{translation?"Ẩn nghĩa":"Xem nghĩa"}</button>
 <div role="group" aria-label="Dạng công thức" className="grid grid-cols-3 gap-1.5">{([["affirmative","Khẳng định"],["negative","Phủ định"],["question","Nghi vấn"]] as const).map(([id,label])=><Choice key={id} label={label} on={id===form} action={()=>setForm(id)}/>)}</div><p aria-live="polite" className="break-words rounded-xl border border-border-default p-3 font-mono text-sm text-[#17233D]">{tense.formula[form]}</p><p className="text-xs text-text-secondary">Công thức lấy từ bài học. Ví dụ và hình thời gian minh họa một cách dùng, không bao quát mọi ngoại lệ.</p></div></div>
 </Panel>;
}
function Assembly(){
 const [variant,setVariant]=useState(0),[placed,setPlaced]=useState<string[]>([]),[checked,setChecked]=useState(false);
 const s=SENTENCES[variant];
 function add(id:string){if(s.chunks.some(c=>c.id===id)){setPlaced(old=>old.includes(id)?old:[...old,id]);setChecked(false)}}
 function reset(){setPlaced([]);setChecked(false)}
 return <Panel><h2 className="text-xl font-bold">Xưởng lắp ráp câu</h2><p className="text-sm text-text-secondary">Đổi cấu trúc, rồi kéo hoặc chạm từng cụm để dựng câu mẫu về hóa đơn.</p><div role="group" aria-label="Kiểu câu" className="grid grid-cols-3 gap-2">{SENTENCES.map((x,i)=><Choice key={x.id} label={x.label} on={variant===i} action={()=>{setVariant(i);reset()}}/>)}</div>
 <div className="max-w-md"><JourneyScene scene="office"/></div><div role="group" aria-label="Vùng lắp ráp câu" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();add(e.dataTransfer.getData("text/plain"))}} className="min-h-28 rounded-xl border-2 border-dashed border-[#B9A5DF] bg-[#F8F5FD] p-3"><p className="mb-2 font-mono text-xs font-bold text-[#5B21B6]">{placed.length}/{s.chunks.length} CỤM</p><div className="flex flex-wrap gap-2">{placed.map(id=>{const c=s.chunks.find(x=>x.id===id)!;return <button key={id} className={btn} onClick={()=>{setPlaced(old=>old.filter(x=>x!==id));setChecked(false)}}><span lang="en" className="block">{c.text}</span><span className="block text-xs font-normal">{c.role} · Bỏ cụm</span></button>})}</div></div>
 <div role="group" aria-label="Kho cụm từ" className="flex flex-wrap gap-2">{[...s.chunks].sort((a,b)=>a.text.localeCompare(b.text,"en")).filter(c=>!placed.includes(c.id)).map(c=><button key={c.id} draggable onDragStart={e=>e.dataTransfer.setData("text/plain",c.id)} onClick={()=>add(c.id)} className={btn} lang="en">{c.text}</button>)}</div>
 {checked&&<div role="status" className="rounded-xl bg-[#F3ECFF] p-3"><p className="font-bold">{matchesAssembly(s.chunks,placed)?"Đúng câu mẫu!":"Chưa đúng trật tự câu mẫu."}</p>{matchesAssembly(s.chunks,placed)&&<p className="text-sm">{s.note}</p>}</div>}
 <div className="flex flex-wrap gap-2"><button className={btn} onClick={reset}>Xếp lại</button><button className={primary} disabled={placed.length!==s.chunks.length} onClick={()=>setChecked(true)}>Kiểm tra câu</button></div><details className="text-sm"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#5B21B6]">Xem câu mẫu và quy tắc</summary><p lang="en" className="font-semibold">{s.chunks.map(c=>c.text).join(" ")}</p><p>{s.note}</p></details><p className="text-xs text-text-secondary">Kiểm tra đúng câu mẫu cố định, không phải bộ chấm ngữ pháp tổng quát.</p></Panel>;
}
function WordLab(){
 const [slot,setSlot]=useState(0),[chosen,setChosen]=useState<string|null>(null);
 const s=WORD_SLOTS[slot];
 return <Panel><h2 className="text-xl font-bold">Họ từ trong câu</h2><p className="text-sm text-text-secondary">Chọn vị trí cần điền, sau đó thử một dạng của họ từ success.</p><div role="group" aria-label="Vị trí từ" className="grid grid-cols-3 gap-2">{WORD_SLOTS.map((w,i)=><Choice key={w.role} label={w.role} on={slot===i} action={()=>{setSlot(i);setChosen(null)}}/>)}</div>
 <div className="rounded-xl bg-[#EAF1FF] p-4 text-center"><p className="text-xs font-bold text-[#1D4ED8]">VỊ TRÍ CẦN {s.role.toUpperCase()}</p><p className="mt-3 break-words text-xl font-bold" lang="en">{s.before} <span className="inline-block rounded-md border-2 border-[#2563EB] bg-white px-2 py-1">{chosen??"___"}</span>{s.after==="."?".":" "+s.after}</p></div>
 <div role="group" aria-label="Chọn dạng từ" className="flex flex-wrap gap-2">{WORD_SLOTS.map(w=><Choice key={w.word} label={w.word} on={chosen===w.word} action={()=>setChosen(w.word)}/>)}</div>{chosen&&<div role="status" className="rounded-xl bg-[#F3ECFF] p-3"><p className="font-bold">{chosen===s.word?"Chính xác!":"Dạng này chưa phù hợp."}</p><p className="text-sm">{s.why}</p></div>}</Panel>;
}
function Conditional(){
 const [index,setIndex]=useState(1);const c=CONDITIONS[index];
 return <Panel><h2 className="text-xl font-bold">Bốn kiểu điều kiện</h2><p className="text-sm text-text-secondary">Chọn kiểu tình huống để quan sát thay đổi ở hai vế câu.</p><div role="group" aria-label="Kiểu điều kiện" className="grid grid-cols-2 gap-2">{CONDITIONS.map((x,i)=><Choice key={x.type} label={x.type+" · "+x.label} on={index===i} action={()=>setIndex(i)}/>)}</div><div aria-live="polite" className="space-y-3"><div className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"><div className="rounded-xl bg-[#FFF1DB] p-4"><p className="text-xs font-bold text-[#92400E]">ĐIỀU KIỆN</p><p lang="en" className="mt-2 break-words font-bold">{c.if}</p></div><span className="text-center text-2xl text-[#92400E]" aria-label="dẫn tới">→</span><div className="rounded-xl bg-[#E4F7F2] p-4"><p className="text-xs font-bold text-[#0F766E]">KẾT QUẢ</p><p lang="en" className="mt-2 break-words font-bold">{c.result}</p></div></div><p className="text-sm">{c.vi}</p><p className="rounded-xl bg-[#F3ECFF] p-3 font-mono text-sm">{c.pattern}</p><p className="text-sm text-text-secondary">{c.note}</p></div></Panel>;
}
export function GrammarPlayground({tenses}:{tenses:TenseItem[]}){
 const [mode,setMode]=useState<Mode>("12 thì");
 return <div className="studio-grammar mx-auto max-w-5xl space-y-4 pb-20"><header className="space-y-2"><Link href="/learn" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#5B21B6] underline underline-offset-4">← Học lý thuyết</Link><p className="font-mono text-xs font-bold text-[#5B21B6]">GRAMMAR PLAYGROUND</p><h1 className="text-3xl font-extrabold">Thử nghiệm ngữ pháp</h1><p className="text-sm text-text-secondary">Một tình huống công sở, bốn công cụ khám phá. Kết quả chỉ dùng trong phiên học, không tính điểm.</p></header><div role="group" aria-label="Phòng thí nghiệm" className="grid grid-cols-2 gap-2 sm:grid-cols-4">{modes.map(m=><Choice key={m} label={m} on={mode===m} action={()=>setMode(m)}/>)}</div>{mode==="12 thì"?<Tenses tenses={tenses}/>:mode==="Ghép câu"?<Assembly/>:mode==="Biến đổi từ"?<WordLab/>:<Conditional/>}<Link href="/learn" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#5B21B6] underline">Quay về giáo trình đầy đủ</Link></div>;
}

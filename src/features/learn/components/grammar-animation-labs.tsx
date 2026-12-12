"use client";

import {useState} from "react";
import {SENTENCES,WORD_SLOTS} from "../lib/playground";
import {GRAMMAR_SKETCHES} from "./grammar-sketch";

const control="min-h-11 rounded-xl border border-border-input bg-white px-3 py-2 text-sm font-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--studio-accent)]";
const selected=" !border-[var(--studio-accent)] !bg-[var(--studio-tint)] studio-accent";
const ink="var(--color-text-primary)",line="var(--color-border-input)",accent="var(--studio-accent)",tint="var(--studio-tint)",surface="var(--color-bg-surface)",teal="var(--studio-teal)",blue="var(--color-primary-default)";
export const PLACES=[
 {word:"in",x:112,y:98,phrase:"in the box",vi:"Trong chiếc hộp bên trái."},
 {word:"on",x:220,y:115,phrase:"on the table",vi:"Trên mặt bàn, tiếp xúc với mặt bàn."},
 {word:"under",x:180,y:173,phrase:"under the table",vi:"Bên dưới mặt bàn."},
 {word:"beside",x:62,y:115,phrase:"beside the box",vi:"Bên cạnh chiếc hộp bên trái."},
 {word:"between",x:195,y:115,phrase:"between the boxes",vi:"Ở giữa hai chiếc hộp."},
] as const;
export const MODAL_SCENES=[
 {word:"can",label:"Cho phép thông thường",sentence:"You can use the printer.",vi:"Bạn được phép sử dụng máy in.",note:"Trong tình huống này, can cho phép sử dụng thiết bị. Can cũng có thể chỉ khả năng."},
 {word:"may",label:"Cho phép trang trọng",sentence:"You may enter the meeting room.",vi:"Bạn được phép vào phòng họp.",note:"May có thể cấp phép với sắc thái trang trọng. Trong ngữ cảnh khác, may diễn tả khả năng."},
 {word:"should",label:"Lời khuyên",sentence:"You should back up your files.",vi:"Bạn nên sao lưu các tệp.",note:"Should ở đây đưa ra lời khuyên, không phải một quy định bắt buộc."},
 {word:"must",label:"Yêu cầu bắt buộc",sentence:"You must show your pass.",vi:"Bạn phải xuất trình thẻ.",note:"Must ở đây diễn tả yêu cầu bắt buộc; trong ngữ cảnh suy luận, nó có thể có nghĩa khác."}
] as const;
function Choice({label,on,action}:{label:string;on:boolean;action:()=>void}){return <button type="button" className={control+(on?selected:"")} aria-pressed={on} onClick={action}>{label}</button>}
function Frame({title,children}:{title:string;children:React.ReactNode}){return <section aria-label={title} className="min-w-0 space-y-3 rounded-2xl border border-border-default bg-white p-3 sm:p-4"><h3 className="text-lg font-bold text-text-primary">{title}</h3>{children}</section>}
/** Stable object and reference geometry; motion is triggered only by a selection. */
export function SpatialLab(){
 const [index,setIndex]=useState(0);const p=PLACES[index];
 return <Frame title="Phòng thí nghiệm giới từ không gian"><p className="text-sm text-text-secondary">Chọn giới từ để di chuyển quả bóng. Hình minh họa bổ trợ, không thay thế bài liên từ và giới từ thời gian.</p>
 <svg role="img" aria-label={"Quả bóng "+p.vi} viewBox="0 0 360 212" className="block h-auto w-full rounded-xl bg-[var(--studio-tint)]">
  <path d="M18 194H342" stroke={line} strokeWidth="1.5"/>
  <rect x="30" y="126" width="300" height="12" rx="3" fill={surface} stroke={ink} strokeWidth="2"/>
  <path d="M46 138V193M314 138V193" stroke={ink} strokeWidth="8"/>
  {[80,250].map(x=><g key={x}><rect x={x} y="65" width="64" height="61" rx="4" fill={surface} stroke={ink} strokeWidth="2"/><rect x={x+5} y="70" width="54" height="48" rx="3" fill={tint} stroke={line}/><path d={`M${x} 120h64`} stroke={ink} strokeWidth="2"/></g>)}
  <g className="motion-safe:transition-transform motion-safe:duration-300" style={{transform:`translate(${p.x}px,${p.y}px)`}}><circle r="11" fill={accent} stroke={surface} strokeWidth="2"/><path d="M-4 -5q4 -4 8 0" stroke={surface} strokeWidth="1.5" fill="none"/></g>
  <text x="180" y="207" textAnchor="middle" fill={ink} fontSize="10">Bàn và hai hộp nhìn từ phía trước</text>
 </svg>
 <div role="group" aria-label="Vị trí quả bóng" className="flex flex-wrap gap-2">{PLACES.map((x,i)=><Choice key={x.word} label={x.word} on={index===i} action={()=>setIndex(i)}/>)}</div>
 <div role="status" className="rounded-xl bg-[var(--studio-tint)] p-3"><p lang="en" className="break-words text-lg font-bold">The ball is <span className="studio-accent">{p.phrase}</span>.</p><p className="mt-1 text-sm text-text-secondary">{p.vi}</p></div>
 </Frame>;
}
export function VoiceMotionLab(){
 const [passive,setPassive]=useState(false);
 const s=SENTENCES[passive?1:0];
 return <Frame title="Quan sát chuyển đổi chủ động – bị động"><p className="text-sm text-text-secondary">Hai đối tượng đổi vị trí ngữ pháp; hành động thực tế vẫn giữ nguyên hướng.</p>
 <svg role="img" aria-label={passive?"Hóa đơn đứng đầu câu, nhân viên vẫn là tác nhân.":"Nhân viên đứng đầu câu và tác động lên hóa đơn."} viewBox="0 0 360 170" className="block h-auto w-full rounded-xl bg-[var(--studio-tint)]">
  <g className="motion-safe:transition-transform motion-safe:duration-300" style={{transform:`translate(${passive?270:60}px,48px)`}}><circle cy="-14" r="12" fill={surface} stroke={ink} strokeWidth="2"/><path d="M-21 27V11Q0 -9 21 11V27Z" fill={teal} stroke={ink} strokeWidth="2"/></g>
  <g className="motion-safe:transition-transform motion-safe:duration-300" style={{transform:`translate(${passive?60:270}px,48px)`}}><rect x="-17" y="-25" width="34" height="50" rx="4" fill={surface} stroke={ink} strokeWidth="2"/><path d="M-10 -13H10M-10 -4H10M-10 5H7" stroke={blue} strokeWidth="2"/></g>
  <path d={passive?"M241 47H94l9 -5m-9 5l9 5":"M90 47H237l-9 -5m9 5l-9 5"} stroke={accent} strokeWidth="2.5" fill="none"/>
  <rect x="123" y="24" width="114" height="46" rx="10" fill={surface} stroke={accent}/>
  <text x="180" y="51" textAnchor="middle" fill={ink} fontSize="13" fontWeight="700">{passive?"are checked":"checks"}</text>
  <g fill={ink} textAnchor="middle" fontSize="12" fontWeight="650"><text x="60" y="99">{passive?"The invoices":"The clerk"}</text><text x="270" y="99">{passive?"by the clerk":"the invoices"}</text></g>
  <g fill={ink} textAnchor="middle" fontSize="10"><text x="60" y="116">Chủ ngữ</text><text x="270" y="116">{passive?"Tác nhân":"Tân ngữ"}</text><text x="180" y="151">Mũi tên: hướng tác động thực tế</text></g>
 </svg>
 <div role="group" aria-label="Quan sát dạng câu" className="grid grid-cols-2 gap-2"><Choice label="Quan sát chủ động" on={!passive} action={()=>setPassive(false)}/><Choice label="Quan sát bị động" on={passive} action={()=>setPassive(true)}/></div>
 <div role="status" className="space-y-2 rounded-xl bg-[var(--studio-tint)] p-3"><p lang="en" className="flex flex-wrap gap-2 text-base font-bold">{s.chunks.map(c=><span key={c.id} className="rounded-md bg-white px-2 py-1">{c.text}</span>)}</p><p className="text-sm text-text-secondary">{s.note}</p></div>
 </Frame>;
}
export function ModalSceneLab(){
 const [index,setIndex]=useState(0);const s=MODAL_SCENES[index];
 return <Frame title="Sắc thái trong tình huống công sở"><p className="text-sm text-text-secondary">Chọn tình huống, không xếp các modal thành một thang xác suất.</p>
 <svg role="img" aria-label={s.label} viewBox="0 0 360 160" className="block h-auto w-full rounded-xl bg-[var(--studio-tint)]">
  <rect x="20" y="18" width="320" height="124" rx="10" fill={surface} stroke={line}/>
  <circle cx="66" cy="60" r="17" fill={tint} stroke={ink} strokeWidth="2"/><path d="M40 124V94Q66 73 92 94V124Z" fill={teal} stroke={ink} strokeWidth="2"/>
  {index===0?<g><rect x="179" y="50" width="104" height="60" rx="7" fill={tint} stroke={ink} strokeWidth="2"/><rect x="200" y="25" width="60" height="41" fill={surface} stroke={ink} strokeWidth="2"/><path d="M208 37h44m-44 9h44" stroke={line} strokeWidth="2"/><rect x="195" y="85" width="72" height="32" fill={surface} stroke={ink} strokeWidth="2"/></g>:index===1?<g><rect x="198" y="31" width="76" height="102" rx="3" fill={tint} stroke={ink} strokeWidth="2"/><path d="M209 42l48 -8v90l-48 -8z" fill={surface} stroke={ink} strokeWidth="2"/><circle cx="249" cy="81" r="3" fill={accent}/></g>:index===2?<g><rect x="181" y="39" width="107" height="69" rx="5" fill={tint} stroke={ink} strokeWidth="2"/><path d="M171 115H298l-8 8H179Z" fill={surface} stroke={ink} strokeWidth="2"/><path d="M234 88V58l-10 10m10 -10l10 10" stroke={accent} strokeWidth="3" fill="none"/></g>:<g><rect x="206" y="39" width="61" height="87" rx="6" fill={tint} stroke={ink} strokeWidth="2"/><circle cx="236" cy="65" r="10" fill={surface} stroke={ink}/><path d="M220 85h32M220 95h32M220 105h23" stroke={accent} strokeWidth="2"/></g>}
  <g className="motion-safe:animate-in motion-safe:fade-in" key={s.word}><rect x="101" y="29" width="72" height="32" rx="10" fill={accent}/><path d="M112 61l-8 12 24-12" fill={accent}/><text x="137" y="50" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="700">{s.word}</text></g>
 </svg>
 <div role="group" aria-label="Tình huống modal" className="grid grid-cols-2 gap-2">{MODAL_SCENES.map((x,i)=><Choice key={x.word} label={x.word+" · "+x.label} on={index===i} action={()=>setIndex(i)}/>)}</div>
 <div role="status" className="space-y-1 rounded-xl bg-[var(--studio-tint)] p-3"><p lang="en" className="text-lg font-bold">{s.sentence}</p><p className="text-sm">{s.vi}</p><p className="text-sm text-text-secondary">{s.note}</p></div>
 </Frame>;
}
/** Derivational stages use the existing, reviewed-in-app success word family. */
export function WordFactoryLab(){
 const [index,setIndex]=useState(0);
 const slots=[...WORD_SLOTS,{role:"Động từ",before:"We hope to",word:"succeed",after:".",why:"Sau hope to dùng động từ nguyên mẫu succeed. Đây là dạng động từ cùng họ với success, không phải success cộng một hậu tố."}];
 const slot=slots[index];
 return <Frame title="Word Factory · Xưởng tạo từ"><p className="text-sm text-text-secondary">Chọn từ loại để xem dạng từ, chức năng và cách dùng. Không phải mọi từ cùng họ đều tạo bằng cách thêm hậu tố.</p>
 <div className="space-y-3 rounded-xl bg-[var(--studio-tint)] p-4">
 <div className="flex min-h-20 flex-wrap items-center justify-center gap-2" lang="en"><span className="rounded-lg border border-border-input bg-white px-3 py-3 text-lg font-bold">{index===3?"succeed":"success"}</span>{(index===1||index===2)&&<><span aria-hidden="true">+</span><span className="rounded-lg border border-[var(--studio-accent)] bg-white px-3 py-3 font-bold studio-accent">-ful</span></>}{index===2&&<><span aria-hidden="true">+</span><span className="rounded-lg border border-[var(--studio-accent)] bg-white px-3 py-3 font-bold studio-accent">-ly</span></>}</div>
 <p className="text-center text-sm text-text-secondary">{index===3?"Dạng động từ cùng họ":"↓ Kết quả"}</p><p lang="en" className="break-words text-center text-2xl font-extrabold studio-accent">{slot.word}</p><p className="text-center text-sm font-semibold">{slot.role}</p></div>
 <div role="group" aria-label="Từ loại cần tạo" className="flex flex-wrap gap-2">{slots.map((w,i)=><Choice key={w.word} label={w.role} on={index===i} action={()=>setIndex(i)}/>)}</div>
 <div role="status" className="space-y-1 rounded-xl border border-border-default p-3"><p lang="en" className="break-words text-lg font-bold">{slot.before} <span className="studio-accent">{slot.word}</span>{slot.after==="."?".":" "+slot.after}</p><p className="text-sm text-text-secondary">{slot.why}</p></div>
 </Frame>;
}
/** Observe the relative clause attached to the preceding noun, not a free-form parser. */
export function ClauseBuilderLab(){
 const [expanded,setExpanded]=useState(false);
 const s=GRAMMAR_SKETCHES.relative_clauses;
 return <Frame title="Clause Builder · Xưởng mệnh đề"><p className="text-sm text-text-secondary">Thêm mệnh đề quan hệ để thấy thông tin được gắn vào danh từ như thế nào.</p>
 <div className="space-y-3 rounded-xl bg-[var(--studio-tint)] p-4">
 <div className="flex flex-wrap items-center justify-center gap-2" lang="en"><span className="rounded-lg border border-border-input bg-white px-3 py-3 font-bold">{s.before[0]}</span>{expanded&&<span className="rounded-lg border-2 border-[var(--studio-accent)] bg-white px-3 py-3 font-bold studio-accent">{s.after[1]}</span>}<span className="rounded-lg border border-border-input bg-white px-3 py-3 font-bold">{expanded?s.after[2]:s.before[1]}</span></div>
 {expanded&&<div className="border-l-2 border-[var(--studio-accent)] pl-3 text-sm"><p className="font-bold studio-accent">who works here → The clerk</p><p className="text-text-secondary">Mệnh đề quan hệ bổ nghĩa cho danh từ đứng trước.</p></div>}
 </div>
 <div role="group" aria-label="Cấu trúc mệnh đề" className="flex flex-wrap gap-2"><Choice label="Câu đơn" on={!expanded} action={()=>setExpanded(false)}/><Choice label="Thêm mệnh đề quan hệ" on={expanded} action={()=>setExpanded(true)}/></div>
 <div role="status" className="space-y-1 rounded-xl border border-border-default p-3"><p lang="en" className="break-words text-lg font-bold">{(expanded?s.after:s.before).filter(Boolean).join(" ")}</p><p className="text-sm text-text-secondary">{expanded?s.note:"Câu đơn: The clerk là chủ ngữ, is helpful là vị ngữ. Khi thêm who works here, vị ngữ chính không đổi."}</p></div>
 </Frame>;
}
export function comparisonSentence(a:number,b:number){
 return a===b?"A is as fast as B.":a>b?"A is faster than B.":"B is faster than A.";
}
/** Relative speed is a dimensionless teaching input, not a physical measurement. */
export function ComparisonSimulator(){
 const [a,setA]=useState(7),[b,setB]=useState(4);
 const sentence=comparisonSentence(a,b);
 return <Frame title="Comparison Simulator · Mô phỏng so sánh"><p className="text-sm text-text-secondary">Thay đổi tốc độ tương đối của hai đối tượng và quan sát cấu trúc câu.</p>
 <svg role="img" aria-label={`Tốc độ A: ${a}; tốc độ B: ${b}`} viewBox="0 0 360 134" className="block h-auto w-full rounded-xl bg-[var(--studio-tint)]">
 {[{label:"A",value:a,y:36,color:accent},{label:"B",value:b,y:86,color:teal}].map(item=><g key={item.label}><text x="18" y={item.y+17} fontSize="16" fontWeight="700" fill={ink}>{item.label}</text><rect x="46" y={item.y} width="270" height="26" rx="6" fill={surface} stroke={line}/><rect x="46" y={item.y} width={item.value*27} height="26" rx="6" fill={item.color} className="motion-safe:transition-[width] motion-safe:duration-300"/><text x="340" y={item.y+17} textAnchor="middle" fontSize="13" fontWeight="700" fill={ink}>{item.value}</text></g>)}
 </svg>
 <div className="space-y-2">{[{id:"a",label:"A",value:a,set:setA},{id:"b",label:"B",value:b,set:setB}].map(item=><label key={item.id} className="block text-sm font-semibold">Tốc độ {item.label}: {item.value}<input type="range" min={1} max={10} step={1} value={item.value} onChange={e=>item.set(Number(e.target.value))} aria-label={"Tốc độ "+item.label} className="block h-11 w-full accent-[var(--studio-accent)]"/></label>)}</div>
 <div role="status" className="space-y-1 rounded-xl border border-border-default p-3"><p lang="en" className="text-lg font-bold">{sentence}</p><p className="text-sm text-text-secondary">{a===b?"So sánh bằng: as + tính từ + as.":"So sánh hơn: faster than."}</p></div>
 </Frame>;
}

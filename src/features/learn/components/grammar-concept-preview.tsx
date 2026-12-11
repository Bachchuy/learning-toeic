"use client";
import {useState} from "react";
import {ArrowLeftRight} from "lucide-react";
import {GrammarSketch,GRAMMAR_SKETCHES,SKETCH_GUIDANCE} from "./grammar-sketch";
export function GrammarConceptPreview({tagCode,compact=false,discoveryId,recallMode=false}:{tagCode:string;compact?:boolean;discoveryId?:string;recallMode?:boolean}){
 const [alternate,setAlternate]=useState(false);
 if(!Object.hasOwn(GRAMMAR_SKETCHES,tagCode))return null;
 const guidance=SKETCH_GUIDANCE[tagCode as keyof typeof SKETCH_GUIDANCE];
 return <section aria-label="Quan sát và đối chiếu" className="min-w-0 space-y-2">
   <div role="status"><GrammarSketch tagCode={tagCode} alternate={alternate} compact={compact} teaching recallMode={recallMode}/></div>
   <button id={discoveryId} type="button" aria-pressed={alternate} onClick={()=>setAlternate(v=>!v)} className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-border-input bg-white px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"><ArrowLeftRight size={16} className="shrink-0" aria-hidden="true"/> <span>{alternate?"Quay lại: ":"Đối chiếu: "}{guidance.labels[alternate?0:1]}</span></button>
   <details className="rounded-lg border border-border-default bg-white px-3 text-sm"><summary className="min-h-11 cursor-pointer py-3 font-semibold text-text-primary">Tự giải thích: {guidance.question}</summary><p className="pb-3 leading-relaxed text-text-secondary">{guidance.answer}</p></details>
   <p className="text-xs text-text-secondary">Minh họa một cách dùng. Không tính điểm tự luyện.</p>
 </section>;
}

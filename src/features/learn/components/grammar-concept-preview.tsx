"use client";
import {useState} from "react";
import {ArrowLeftRight} from "lucide-react";
import {GrammarSketch,GRAMMAR_SKETCHES} from "./grammar-sketch";
export function GrammarConceptPreview({tagCode,compact=false,discoveryId}:{tagCode:string;compact?:boolean;discoveryId?:string}){
 const [alternate,setAlternate]=useState(false);
 if(!(tagCode in GRAMMAR_SKETCHES))return null;
 return <div className="space-y-1.5 min-w-0">
 <GrammarSketch tagCode={tagCode} alternate={alternate} compact={compact}/>
 <button id={discoveryId} type="button" aria-pressed={alternate} onClick={()=>setAlternate(v=>!v)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#DED5F1] bg-white px-3 py-2 text-sm font-semibold text-[#6D28D9] hover:bg-[#F3ECFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"><ArrowLeftRight size={16} aria-hidden="true"/> {alternate?"Ví dụ ban đầu":"Thử đổi ví dụ"}</button>
 {compact ? <details className="text-xs text-text-secondary"><summary className="min-h-8 cursor-pointer py-1.5 font-medium">Vì sao? · Minh họa bổ trợ</summary><p className="pb-2 leading-relaxed">{GRAMMAR_SKETCHES[tagCode as keyof typeof GRAMMAR_SKETCHES].note} Không tính điểm.</p></details> : <span className="mt-1 block text-xs text-text-secondary">Minh họa bổ trợ, không tính điểm.</span>}
 </div>;
}

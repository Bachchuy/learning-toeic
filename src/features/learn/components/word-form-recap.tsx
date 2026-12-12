import {CheckCircle2,XCircle} from "lucide-react";
import {getSuffixRecap,getWordFormTrap} from "@/core/wordFormRecap";
import {SEMANTIC_ROLES,type SemanticRole} from "@/core/lessonSemanticRoles";
import {HighlightedExample} from "./lesson-highlights-context";
import {InlineEnglish} from "./inline-english";

export function WordFormSuffixRecap({signal,example}:{signal:string;example:string}){
 const recap=getSuffixRecap(signal,example);
 if(!recap)return null;
 const style=SEMANTIC_ROLES[recap.role];
 return <div data-suffix-recap={recap.role} className="space-y-3">
  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
   {recap.entries.map(row=><div key={row.word} className="min-w-0 rounded-lg border border-border-default bg-bg-page px-2.5 py-2">
    <p lang="en" className="break-words text-base font-semibold leading-relaxed">{row.word.slice(0,-row.ending.length)}<mark data-suffix-ending={row.ending} className="rounded-sm underline decoration-2 underline-offset-4" style={{color:style.ink,backgroundColor:style.bg,textDecorationColor:style.ink}}>{row.ending}</mark></p>
    <p className="text-xs leading-relaxed text-text-secondary">{row.meaning}</p>
   </div>)}
  </div>
  <p className="text-xs leading-relaxed text-text-secondary">Chỉ phần đuôi được tô màu. Đây là dấu hiệu gợi ý {recap.label.toLowerCase()}, không phải quy tắc tuyệt đối.</p>
 </div>;
}
function FocusSentence({sentence,focus,role}:{sentence:string;focus:string;role:SemanticRole}){
 return <p lang="en" className="break-words text-base font-semibold leading-relaxed"><HighlightedExample text={sentence} semanticSpans={[{start:sentence.indexOf(focus),text:focus,role}]}/></p>;
}
function ReasonPattern({tokens}:{tokens:NonNullable<ReturnType<typeof getWordFormTrap>>["pattern"]}){
 return <div data-trap-pattern className="flex flex-wrap items-stretch gap-1.5">
  {tokens.map((token,i)=>{const style=token.role?SEMANTIC_ROLES[token.role]:undefined;return <div key={i} className="min-w-0 rounded-md border border-border-default px-2 py-1.5" style={style?{color:style.ink,backgroundColor:style.bg}:undefined}>
   <p lang="en" className="break-words text-sm font-semibold">{token.text}</p>
   <p className="text-xs">{token.label}</p>
  </div>;})}
 </div>;
}
export function WordFormTrap({bad,good}:{bad:string;good:string}){
 const trap=getWordFormTrap(bad,good);
 if(!trap)return null;
 const at=bad.indexOf(trap.badFocus);
 return <div data-word-form-trap className="space-y-3">
  <p data-trap-lead className="text-sm leading-relaxed"><InlineEnglish text={trap.lead} enabled="extended"/></p>
  <div className="space-y-1.5"><p className="text-xs font-semibold text-text-secondary">NHÌN CẤU TRÚC</p><ReasonPattern tokens={trap.pattern}/></div>
  <div className="grid gap-2 sm:grid-cols-2">
   <div className="space-y-2 rounded-xl border border-[#FDA4AF] bg-[#FFF1F2] p-3">
    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#9F1239]"><XCircle size={18} aria-hidden="true"/> Không phù hợp</p>
    <p lang="en" className="break-words text-base font-semibold leading-relaxed">{bad.slice(0,at)}<mark data-trap-error className="rounded-sm bg-[#FFE4E6] text-[#9F1239] underline decoration-2 underline-offset-4">{trap.badFocus}</mark>{bad.slice(at+trap.badFocus.length)}</p>
    <p className="text-sm leading-relaxed"><InlineEnglish text={trap.badWhy} enabled="extended"/></p>
   </div>
   <div className="space-y-2 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] p-3">
    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#166534]"><CheckCircle2 size={18} aria-hidden="true"/> Phù hợp</p>
    <FocusSentence sentence={good} focus={trap.goodFocus} role={trap.role}/>
    <p className="text-sm leading-relaxed"><InlineEnglish text={trap.goodWhy} enabled="extended"/></p>
   </div>
  </div>
  {trap.extra&&<div className="space-y-1.5 rounded-lg border border-border-default bg-bg-page p-3">
   <p className="text-xs font-semibold text-text-secondary">ĐỐI CHIẾU CÁCH DÙNG KHÁC</p>
   <FocusSentence sentence={trap.extra.sentence} focus={trap.extra.focus} role={trap.extra.role}/>
   <ReasonPattern tokens={trap.extra.pattern}/>
   <p className="text-sm leading-relaxed"><InlineEnglish text={trap.extra.why} enabled="extended"/></p>
  </div>}
  <p data-trap-takeaway className="border-l-2 border-primary pl-2.5 text-sm leading-relaxed"><span className="font-semibold">Cách tránh bẫy: </span><InlineEnglish text={trap.takeaway} enabled="extended"/></p>
 </div>;
}

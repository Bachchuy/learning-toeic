import {TOPIC_PRIMERS} from "../lib/pedagogy-primer";
export function PedagogyPrimer({tagCode,recallMode}:{tagCode:string;recallMode:boolean}){
 const p=TOPIC_PRIMERS[tagCode];
 if(!p)return null;
 return <details data-pedagogy-primer={tagCode} open={["conditionals","modals","comparisons","inversion"].includes(tagCode)||undefined} className="rounded-xl border border-border-default bg-bg-page px-3">
  <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">Nền tảng cần biết · Ví dụ dẫn nhập</summary>
  <div className="space-y-2 pb-3">
   <p className="text-sm font-semibold">{p.goal}</p>
   <div className="rounded-lg border border-border-default bg-white p-3 space-y-1"><p lang="en" className="font-semibold leading-relaxed">{p.example}</p>{!recallMode&&<p className="text-sm text-text-secondary">{p.translation}</p>}</div>
   <ol className="list-decimal space-y-1 pl-5 text-sm leading-relaxed">{p.steps.map(s=><li key={s}>{s}</li>)}</ol>
   {p.terms&&<details className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Giải thích ký hiệu và thuật ngữ</summary><div className="space-y-1 pb-3">{p.terms.map(t=><p key={t} className="text-sm leading-relaxed">{t}</p>)}</div></details>}
  </div>
 </details>;
}

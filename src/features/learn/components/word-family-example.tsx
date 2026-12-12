import {getWordFamily} from "@/core/wordFamilyExamples";
import {SEMANTIC_ROLES} from "@/core/lessonSemanticRoles";
import {HighlightedExample,RecallableTranslation} from "./lesson-highlights-context";

const labels={verb:"Động từ",noun:"Danh từ",adjective:"Tính từ",adverb:"Trạng từ"} as const;
export function WordFamilyExample({example,recallMode}:{example:string;recallMode:boolean}){
 const family=getWordFamily(example);if(!family)return null;
 return <div data-word-family={family.name} className="rounded-xl border border-border-default bg-white p-3 sm:p-4 space-y-3">
  <p className="text-sm font-semibold text-text-secondary">Họ từ: <span lang="en" className="font-bold text-text-primary">{family.name}</span></p>
  <div className="divide-y divide-border-default">
   {family.entries.map(row=>{
    const style=SEMANTIC_ROLES[row.role],start=row.sentence.toLowerCase().indexOf(row.word.toLowerCase());
    return <div key={row.word} data-family-entry={row.word} className="grid gap-1 py-2 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-4">
     <div className="min-w-0">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
       <span lang="en" className="break-words text-base font-bold" style={{color:style.ink}}>{row.word}</span>
       <span className="rounded px-1.5 py-0.5 text-xs font-semibold" style={{color:style.ink,backgroundColor:style.bg}}>{labels[row.role]}</span>
      </div>
      <p className="text-sm text-text-secondary">{row.meaning}</p>
     </div>
     <div className="min-w-0 space-y-1">
      <p lang="en" className="break-words text-sm font-medium leading-relaxed sm:text-base"><HighlightedExample text={row.sentence} semanticSpans={[{start,text:row.sentence.slice(start,start+row.word.length),role:row.role}]}/></p>
      <RecallableTranslation textVi={row.translation} recallMode={recallMode} prefix=""/>
      <p className="text-xs text-text-secondary">{row.cue}</p>
     </div>
    </div>;
   })}
  </div>
 </div>;
}

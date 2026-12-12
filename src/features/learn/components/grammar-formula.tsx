import { splitGrammarFormula } from "@/core/lesson-navigation";
import { highlightFormulaNotation, splitFormulaDisplayRows } from "@/core/grammarFormulaHighlights";
import { SEMANTIC_ROLES,type SemanticRole } from "@/core/lessonSemanticRoles";

type Token={text:string;role?:SemanticRole;label?:string};
type FormulaRow=Token[];
const t=(text:string,role:SemanticRole,label?:string):Token=>({text,role,label});
const plus:Token={text:"+"};
const known:Record<string,Token>={
 S:t("S","subject","Chủ ngữ"),O:t("O","object","Tân ngữ"),Object:t("Object","object","Tân ngữ"),
 NOUN:t("NOUN","noun","Danh từ"),Adj:t("Adj","adjective"),ADJECTIVE:t("ADJECTIVE","adjective"),
 ADV:t("ADV","adverb"),Adv:t("Adv","adverb"),V:t("V","verb"),
 "V-ing":t("V-ing","ing","Dạng -ing"),"V-inf":t("V-inf","infinitive","Nguyên mẫu không to"),
 "V3/V-ed":t("V3/V-ed","participle","Quá khứ phân từ"),"V2/V-ed":t("V2/V-ed","verb","Dạng quá khứ"),
 "am/is/are":t("am/is/are","auxiliary","Dạng be"),"have/has":t("have/has","auxiliary","Dạng have")
};
const explicit:Record<string,FormulaRow[]>={
 "S + V / V(s/es)":[[t("I/you/we/they","subject","Chủ ngữ"),plus,t("V","verb","Nguyên mẫu")],[t("He/she/it","subject","Ngôi ba số ít"),plus,t("V(s/es)","verb","Động từ chia theo ngôi")]],
 "I/you/we/they + V":[[t("I/you/we/they","subject","Chủ ngữ"),plus,t("V","verb","Nguyên mẫu")]],
 "He/she/it + V(s/es)":[[t("He/she/it","subject","Ngôi ba số ít"),plus,t("V(s/es)","verb","Động từ chia theo ngôi")]],
 "S + do/does + not + V-inf":[[t("S","subject"),plus,t("do/does","auxiliary","Trợ động từ"),plus,{text:"not"},plus,t("V-inf","verb","Nguyên mẫu không to")]],
 "Do/Does + S + V-inf?":[[t("Do/Does","auxiliary","Trợ động từ"),plus,t("S","subject"),plus,t("V-inf","verb","Nguyên mẫu không to"),{text:"?"}]],
 "S + am/is/are + ...":[[t("S","subject"),plus,t("am/is/are","linkingVerb","Động từ be"),plus,{text:"…"}]],
 "S + am/is/are + not + ...":[[t("S","subject"),plus,t("am/is/are","linkingVerb","Động từ be"),plus,{text:"not"},plus,{text:"…"}]],
 "Am/Is/Are + S + ...?":[[t("Am/Is/Are","linkingVerb","Động từ be"),plus,t("S","subject"),plus,{text:"…?"}]],
 "S + (ADV) + V + ... / S + modal + V-inf + ...":[[t("S","subject","Chủ ngữ"),plus,t("(ADV)","adverb","Trạng từ (nếu có)"),plus,t("V","verb","Động từ chia phù hợp"),{text:"…"}],[t("S","subject","Chủ ngữ"),plus,t("must / can / should / will","modal","Động từ khuyết thiếu"),plus,t("V-inf","infinitive","Nguyên mẫu không to"),{text:"…"}]],
 "-ize / -ise (finalize), -en (widen, strengthen), -ate (participate), -ify (notify, simplify)":[[t("-ize / -ise","verbSuffix","finalize / organise"),t("-en","verbSuffix","widen / strengthen"),t("-ate","verbSuffix","participate"),t("-ify","verbSuffix","notify / simplify")]],
 "Verb / Noun / Adjective / Adverb (Word Families)":[[t("Verb","verb"),{text:"/"},t("Noun","noun"),{text:"/"},t("Adjective","adjective"),{text:"/"},t("Adverb","adverb")]],
 "be / remain / stay / seem / appear / become / look + ADJECTIVE":[[
 t("be / remain / stay / seem / appear / become / look","linkingVerb","Động từ nối"),plus,t("ADJECTIVE","adjective")]],
 "make / keep / find + Object + ADJECTIVE":[[
 t("make / keep / find","verb","Động từ"),plus,t("Object","object","Tân ngữ"),plus,t("ADJECTIVE","adjective")]],
 "have/has + ADV + V3 / be + ADV + V-ing / modal + ADV + V-inf / be + ADV + V3":[
 [t("have/has","auxiliary","Trợ động từ"),plus,t("ADV","adverb"),plus,t("V3","participle","Quá khứ phân từ")],
 [t("be","auxiliary","Trợ động từ"),plus,t("ADV","adverb"),plus,t("V-ing","ing","Dạng -ing")],
 [t("modal","modal","Động từ khuyết thiếu"),plus,t("ADV","adverb"),plus,t("V-inf","infinitive","Nguyên mẫu")],
 [t("be","auxiliary","Trợ động từ"),plus,t("ADV","adverb"),plus,t("V3","participle","Quá khứ phân từ")]],
 "ADV + Adj / ADV + Adv":[[t("ADV","adverb"),plus,t("Adj","adjective")],[t("ADV","adverb"),plus,t("Adv","adverb")]],
 "ADV, S + V + (O)  hoặc  S + V + (O) + ADV":[
 [t("ADV","adverb"),{text:","},t("S","subject","Chủ ngữ"),plus,t("V","verb"),plus,t("(O)","object","Tân ngữ")],
 [t("S","subject","Chủ ngữ"),plus,t("V","verb"),plus,t("(O)","object","Tân ngữ"),plus,t("ADV","adverb")]]
};
export function GrammarFormula({formula,exampleRoles=[]}:{formula:string;exampleRoles?:readonly SemanticRole[]}){
 const parts=splitGrammarFormula(formula);
 const rows=Object.hasOwn(explicit,formula)?explicit[formula]:parts?.every(part=>Object.hasOwn(known,part))?[parts.flatMap((part,i)=>[...(i?[plus]:[]),known[part]])]:null;
 if(!rows){
  const displayRows=splitFormulaDisplayRows(formula).map(row=>{
    const heading=row.match(/^(LIÊN TỪ|GIỚI TỪ)(?:\s*\([^)]*\))?:\s*/i);
    const content=heading?row.slice(heading[0].length):row;
    return {heading:heading?.[1],segments:highlightFormulaNotation(content,Boolean(heading)||splitFormulaDisplayRows(formula).length>1).map(part=>heading?.[1]==="LIÊN TỪ"&&/^as$/i.test(part.text)?{...part,role:"connector" as const}:part)};
  });
  if(!displayRows.some(row=>row.segments.some(part=>part.role)))return <span className="break-words">{formula}</span>;
  const labels=new Map<string,SemanticRole>();
  const label=(part:{text:string;role:SemanticRole})=>part.role==="infinitive"&&/^V-inf$/i.test(part.text)?"Nguyên mẫu không to":SEMANTIC_ROLES[part.role].label;
  return <span data-grammar-formula className="block min-w-0">
    <span className="block divide-y divide-border-default">{displayRows.map((row,i)=><span key={i} data-formula-row className="block min-w-0 py-2 first:pt-0 last:pb-0">
      {row.heading&&<span className="mb-1 block text-xs font-semibold text-text-secondary">{row.heading==="LIÊN TỪ"?"Liên từ":"Giới từ"}</span>}
      <span className="block break-words font-mono font-semibold leading-loose">{row.segments.map((part,j)=>{
        if(!part.role)return part.text.replace(/ ([+\/]) /g," $1\u00a0");
        const role=part.role, name=label({text:part.text,role});
        if(!exampleRoles.includes(role))labels.set(name,role);
        return <span key={j} data-formula-role={role} title={name} className="rounded-sm px-0.5 underline decoration-2 underline-offset-4 box-decoration-clone" style={{color:SEMANTIC_ROLES[role].ink,backgroundColor:SEMANTIC_ROLES[role].bg}}>{part.text}</span>;
      })}</span>
    </span>)}</span>
    {labels.size>0&&<span data-formula-legend className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-border-default pt-2 font-sans text-[11px] font-medium">{Array.from(labels,([name,role])=><span key={name} style={{color:SEMANTIC_ROLES[role].ink}} className="underline decoration-2 underline-offset-2">{name}</span>)}</span>}
  </span>;
 }
 return <span className="flex min-w-0 flex-col items-start gap-2" aria-label={formula} data-grammar-formula>
 {rows.map((row,i)=><span key={i} data-formula-row className="flex max-w-full flex-wrap items-center gap-1 font-mono text-xs font-semibold sm:gap-1.5 sm:text-sm">
 {i>0&&<span className="text-xs font-sans text-text-secondary">hoặc</span>}
 {row.map((item,j)=>{const style=item.role?SEMANTIC_ROLES[item.role]:undefined;return style?<span key={j} data-formula-role={item.role} className="inline-flex min-w-0 max-w-full flex-col rounded-lg px-1.5 py-1 sm:px-2.5 sm:py-1.5" style={{color:style.ink,backgroundColor:style.bg}}><span className="break-words">{item.text}</span><span className={"font-sans text-[10px] font-medium sm:text-[11px]"+(item.role==="verbSuffix"?" text-text-secondary":"")}>{item.label??style.label}</span></span>:<span key={j} className="break-words text-text-secondary">{item.text}</span>;})}
 </span>)}
 </span>;
}

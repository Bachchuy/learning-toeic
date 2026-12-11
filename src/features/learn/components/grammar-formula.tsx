import { splitGrammarFormula } from "@/core/lesson-navigation";

/** Only label exact explicit notation, never guess syntactic roles from prose. */
const roles:Record<string,{label:string;style:string}>={
  S:{label:"Chủ ngữ",style:"bg-[#EAF1FF] text-[#1D4ED8]"},
  O:{label:"Tân ngữ",style:"bg-[#FFF1DB] text-[#B45309]"},
  Object:{label:"Tân ngữ",style:"bg-[#FFF1DB] text-[#B45309]"},
  NOUN:{label:"Danh từ",style:"bg-[#E4F7F2] text-[#0F766E]"},
  Adj:{label:"Tính từ",style:"bg-[#F3ECFF] text-[#6D28D9]"},
  ADJECTIVE:{label:"Tính từ",style:"bg-[#F3ECFF] text-[#6D28D9]"},
  ADV:{label:"Trạng từ",style:"bg-[#FFF1DB] text-[#B45309]"},
  "V-ing":{label:"Dạng -ing",style:"bg-[#E4F7F2] text-[#0F766E]"},
  "V-inf":{label:"Nguyên mẫu",style:"bg-[#E4F7F2] text-[#0F766E]"},
  "V3/V-ed":{label:"Quá khứ phân từ",style:"bg-[#E4F7F2] text-[#0F766E]"},
  "V2/V-ed":{label:"Dạng quá khứ",style:"bg-[#E4F7F2] text-[#0F766E]"},
  "am/is/are":{label:"Dạng be",style:"bg-[#F3ECFF] text-[#6D28D9]"},
  "have/has":{label:"Dạng have",style:"bg-[#F3ECFF] text-[#6D28D9]"},
};
export function GrammarFormula({ formula }: { formula: string }) {
  const parts = splitGrammarFormula(formula);
  if (!parts) return <span className="break-words font-mono font-semibold">{formula}</span>;
  return <span className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-2 font-mono font-semibold" aria-label={formula}>
    {parts.map((part, i) => {
      const role=Object.hasOwn(roles,part)?roles[part]:undefined;
      return <span key={i} className="inline-flex max-w-full items-center gap-1.5">
        {i > 0 && <span className="text-[#475569]" aria-hidden="true">+</span>}
        <span className={`flex min-w-0 flex-col rounded-lg border border-border-default px-2.5 py-2 ${role?.style??"bg-white text-text-primary"}`}>
          <span className="break-words">{part}</span>{role&&<span className="font-sans text-[10px] font-medium text-text-secondary">{role.label}</span>}
        </span>
      </span>;
    })}
  </span>;
}

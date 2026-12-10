import { splitGrammarFormula } from "@/core/lesson-navigation";

/** Visualize an existing formula without interpreting its syntactic meaning. */
export function GrammarFormula({ formula }: { formula: string }) {
  const parts = splitGrammarFormula(formula);
  if (!parts) return <span className="break-words font-mono font-semibold">{formula}</span>;
  return <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono font-semibold" aria-label={formula}>
    {parts.map((part, i) => <span key={i} className="inline-flex items-center gap-1.5">
      {i > 0 && <span className="text-[#475569]" aria-hidden="true">+</span>}
      <span className={`rounded border px-2 py-1 ${i===0?"border-[#E2E8F0] bg-white text-[#0F172A]":"border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"}`}>{part}</span>
    </span>)}
  </span>;
}

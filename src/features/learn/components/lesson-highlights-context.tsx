"use client";

import { createContext, useContext, useState } from "react";
import { Eye } from "lucide-react";
import { splitTextWithHighlights } from "@/core/lessonHighlightUtils";
import { LESSON_SEMANTIC_ANNOTATIONS } from "@/core/lessonSemanticAnnotations";
import { SEMANTIC_ROLES,semanticLabel,splitSemanticText,type SemanticSpan } from "@/core/lessonSemanticRoles";

export const LessonHighlightsContext = createContext<Record<string, string[]>>(
  {}
);

export function useLessonHighlights() {
  return useContext(LessonHighlightsContext);
}

/**
 * Hiển thị bản dịch tiếng Việt hoặc ẩn để người học Ẩn dịch (Active Recall).
 */
export function RecallableTranslation({
  textVi,
  recallMode,
  prefix = "→ ",
}: {
  textVi: string;
  recallMode: boolean;
  prefix?: string;
}) {
  const [revealed, setRevealed] = useState(false);

  if (!recallMode || revealed) {
    return (
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-[13px] text-[#475569]">
        <span className="italic">
          {prefix}
          {textVi}
        </span>
        {recallMode && revealed && (
          <button
            type="button"
            onClick={() => setRevealed(false)}
            className="text-[11px] font-mono font-semibold text-[#475569] hover:text-[#0F172A] underline cursor-pointer shrink-0"
          >
            Ẩn lại
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setRevealed(true)}
      aria-expanded={false}
      className="inline-flex items-center gap-1.5 min-h-11 px-2.5 py-1 rounded-md bg-[#F1F5F9] hover:bg-[#EFF6FF] text-[#475569] hover:text-[#2563EB] border border-dashed border-[#8190A6] text-[12px] font-medium transition-colors cursor-pointer text-left"
    >
      <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Chạm để xem nghĩa tiếng Việt</span>
    </button>
  );
}

/**
 * Tô sáng và gạch chân cụm từ khóa / cấu trúc trọng tâm trong câu ví dụ tiếng Anh.
 */
export function HighlightedExample({
  text,
  explicitHighlight,
  semanticSpans,
  tone = "primary",
}: {
  text: string;
  explicitHighlight?: string | string[];
  semanticSpans?:readonly SemanticSpan[];
  tone?: "primary" | "invertedPrimary" | "warning";
}) {
  const highlightsMap = useLessonHighlights();
  const semantic=semanticSpans??(Object.hasOwn(LESSON_SEMANTIC_ANNOTATIONS,text)?LESSON_SEMANTIC_ANNOTATIONS[text]:undefined);
  if(semanticSpans!==undefined||semantic?.length)return <>{splitSemanticText(text,semantic??[]).map((seg,i)=>{if(!seg.span)return <span key={i}>{seg.text}</span>;const style=SEMANTIC_ROLES[seg.span.role];return <mark key={i} data-grammar-role={seg.span.role} title={semanticLabel(seg.span)} className="rounded-sm font-semibold underline decoration-2 underline-offset-4 box-decoration-clone" style={{color:style.ink,backgroundColor:style.bg,textDecorationColor:style.ink}}>{seg.text}</mark>;})}</>;
  const highlights = explicitHighlight
    ? Array.isArray(explicitHighlight)
      ? explicitHighlight.filter(Boolean)
      : [explicitHighlight]
    : highlightsMap[text] ?? [];
  const segments = splitTextWithHighlights(text, highlights);

  const markClass =
    tone === "invertedPrimary"
      ? "bg-white text-[#1D4ED8] font-semibold px-1 py-0.5 rounded-[4px] underline decoration-[#2563EB] decoration-2 underline-offset-4"
      : tone === "warning"
        ? "bg-white text-[#B45309] font-semibold px-1 py-0.5 rounded-[4px] underline decoration-[#B45309] decoration-2 underline-offset-4"
        : "bg-[#EFF6FF] text-[#1D4ED8] font-semibold px-1 py-0.5 rounded-[4px] underline decoration-[#2563EB] decoration-2 underline-offset-4";

  return (
    <>
      {segments.map((seg, idx) =>
        seg.highlighted ? (
          <mark key={idx} className={markClass}>
            {seg.text}
          </mark>
        ) : (
          <span key={idx}>{seg.text}</span>
        )
      )}
    </>
  );
}

/** Textual legend matches the exact marked phrase; color is not the only cue. */
export function SemanticLegend({text,semanticSpans}:{text:string;semanticSpans?:readonly SemanticSpan[]}){
 const spans=semanticSpans??(Object.hasOwn(LESSON_SEMANTIC_ANNOTATIONS,text)?LESSON_SEMANTIC_ANNOTATIONS[text]:undefined);
 if(!spans?.length)return null;
 const groups=new Map<string,{label:string;words:string[];ink:string;bg:string}>();
 for(const span of spans){const label=semanticLabel(span),key=span.role+":"+label;const word=span.role==="verbSuffix"?"-"+span.text:span.text;const existing=groups.get(key);if(existing){if(!existing.words.includes(word))existing.words.push(word);}else groups.set(key,{...SEMANTIC_ROLES[span.role],label,words:[word]});}
 return <div role="group" aria-label="Chú giải vai trò ngữ pháp" className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs leading-relaxed">{Array.from(groups.values()).map(group=><span key={group.label} className="max-w-full break-words"><span lang="en" className="rounded-sm font-semibold underline underline-offset-2" style={{color:group.ink,backgroundColor:group.bg}}>{group.words.join(" · ")}</span> <span className="text-text-secondary">— {group.label}</span></span>)}</div>;
}

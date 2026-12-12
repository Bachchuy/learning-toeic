"use client";

import { useState } from "react";
import Link from "next/link";
import { GrammarFormula } from "./grammar-formula";
import {DurationStudy,TenseContrast} from "./tense-situations";
import {TenseMatrixStudy} from "./tense-matrix";
import {PresentSimpleStudy} from "./present-simple-study";
import { PresentContinuousNotes } from "./present-continuous-notes";
import { WordFamilyExample } from "./word-family-example";
import { getWordFamily,WORD_FAMILY_RULE } from "@/core/wordFamilyExamples";
import { getRuleFocusSpans } from "@/core/lessonSemanticRoles";
import { InlineEnglish } from "./inline-english";
import { ConceptFocus, TenseTimeline } from "./tense-visual";
import type {
  DetailedTopicSection,
  GrammarLesson,
  TenseComparison,
  TenseItem,
} from "@/core/grammarLessons";
import type { getRoadmapContextByTag } from "@/core/roadmap";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info,
  Lightbulb,
} from "lucide-react";
import {
  HighlightedExample,
  SemanticLegend,
  RecallableTranslation,
} from "./lesson-highlights-context";

export function DetailedSectionCard({
  sec,
  partNumber,
  minutes,
  recallMode,
  focused = false,
}: {
  sec: DetailedTopicSection;
  partNumber: number;
  minutes: number;
  recallMode: boolean;
  focused?: boolean;
}) {
  return (
    <section className="p-3 sm:p-6 rounded-xl bg-white border border-[#E2E8F0] space-y-4">
      <div className="border-b border-[#F1F5F9] pb-3.5">
        <span className="text-[11px] font-mono font-bold uppercase tracking-[0.08em] text-[#2563EB]">
          Học phần {partNumber} · ~{minutes} phút
        </span>
        <h2 className="text-[18px] sm:text-[20px] font-bold text-[#0F172A] mt-0.5">
          {sec.title}
        </h2>
        {sec.description && (
          <p className="text-[13px] sm:text-[14px] text-[#475569] mt-1 leading-relaxed">
            {sec.description}
          </p>
        )}
      </div>

      {(() => {
        const rules = sec.rules.map((r, rIdx) => (
          <div key={rIdx} className="py-5 first:pt-0 last:pb-0 space-y-3">
            <div className="flex items-start gap-2.5">
              <span className="w-6 h-6 rounded bg-[#F1F5F9] border border-[#E2E8F0] text-[#0F172A] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                {String(rIdx + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[15px] sm:text-[16px] font-bold text-[#0F172A] leading-snug">
                {r.title}
              </h3>
            </div>

            {r.formula && (
              <div className="visual-lesson-figure rounded-xl border border-border-default p-3 space-y-2 break-words">
                <div className="text-xs font-bold uppercase tracking-wide studio-accent">Cấu trúc</div>
                <GrammarFormula formula={r.formula}/>
              </div>
            )}

            <p className="text-[14px] text-[#0F172A] leading-[1.65]">
              <InlineEnglish text={r.explanation} enabled={sec.title.startsWith("Vị trí & Dấu hiệu nhận diện Động từ")?"extended":sec.title==="Vị trí & Cách dùng của Tính từ (Adjectives)"||sec.title==="Vị trí & Cách dùng của Trạng từ (Adverbs)"}/>
            </p>

            {/* Ví dụ song ngữ sạch, hỗ trợ Ẩn dịch */}
            {(() => {const examples=r.examples.map((ex, exIdx) => r.title===WORD_FAMILY_RULE&&getWordFamily(ex.en)?<WordFamilyExample key={exIdx} example={ex.en} recallMode={recallMode}/>:(
                <div
                  key={exIdx}
                  className="rounded-xl border border-border-default bg-bg-page p-3 sm:p-4 space-y-2"
                >
                  <div className="text-base sm:text-lg text-text-primary font-medium leading-relaxed">
                    &ldquo;
                    <HighlightedExample
                      text={ex.en}
                      explicitHighlight={ex.highlight}
                      semanticSpans={getRuleFocusSpans(r.title,ex.en)}
                    />
                    &rdquo;
                  </div>
                  <SemanticLegend text={ex.en} semanticSpans={getRuleFocusSpans(r.title,ex.en)}/>
                  <RecallableTranslation
                    textVi={ex.vi}
                    recallMode={recallMode}
                  />
                </div>
              ));return focused?<ConceptFocus compact unit="ví dụ" labels={r.examples.map((_,i)=>String(i+1))} allLabel="Xem mọi ví dụ">{examples}</ConceptFocus>:<div className="space-y-2.5">{examples}</div>;})()}

            {(r.signals?.length || r.tip) ? <details open={!focused || undefined} className="rounded-lg border border-border-default px-3">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-secondary">Dấu hiệu và lưu ý</summary>
              <div className="space-y-3 pb-3">
            {r.signals && r.signals.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-semibold text-[#475569] mr-1">
                  Dấu hiệu:
                </span>
                {r.signals.map((sig, sIdx) => (
                  <span
                    key={sIdx}
                    className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]"
                  >
                    {sig}
                  </span>
                ))}
              </div>
            )}

            {r.tip && (
              <div className="p-3 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[13px] text-[#0F172A] flex items-start gap-2">
                <Lightbulb
                  className="w-4 h-4 shrink-0 text-[#2563EB] mt-0.5"
                  aria-hidden="true"
                />
                <div className="leading-[1.55]">
                  <span className="font-bold text-[#2563EB]">Mẹo Part 5: </span>
                  <InlineEnglish text={r.tip} enabled={sec.title.startsWith("Vị trí & Dấu hiệu nhận diện Động từ")?"extended":sec.title==="Vị trí & Cách dùng của Tính từ (Adjectives)"||sec.title==="Vị trí & Cách dùng của Trạng từ (Adverbs)"}/>
                </div>
              </div>
            )}
              </div>
            </details>:null}
          </div>
        ));
        return focused ? <ConceptFocus unit="quy tắc" labels={sec.rules.map(r=>r.title)}>{rules}</ConceptFocus> : <div className="divide-y divide-[#E2E8F0]">{rules}</div>;
      })()}
    </section>
  );
}

export function ComparisonCard({
  comp,
  defaultOpen,
  recallMode,
}: {
  comp: TenseComparison;
  defaultOpen: boolean;
  recallMode: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl bg-[#FAFAF7] border border-[#E2E8F0] overflow-hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
        className="w-full min-h-[48px] p-3.5 sm:p-4 flex items-center justify-between gap-3 text-left hover:bg-[#F1F5F9]/70 transition-colors cursor-pointer"
      >
        <div className="space-y-1.5 min-w-0">
          <div className="text-[14px] sm:text-[15px] font-bold text-[#0F172A]">
            {comp.title}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] font-bold">
              {comp.pair[0]}
            </span>
            <span className="text-[#475569] font-sans font-semibold">vs</span>
            <span className="px-2 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] font-bold">
              {comp.pair[1]}
            </span>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2563EB] shrink-0">
          <span className="hidden sm:inline">
            {isOpen ? "Thu gọn" : "Xem đối chiếu"}
          </span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="p-4 pt-2 border-t border-[#E2E8F0] space-y-3.5 bg-white">
          <TenseContrast comp={comp} recallMode={recallMode}/>
        </div>
      )}
    </div>
  );
}

export function PracticeBridgeSection({
  lesson,
  roadmapContext,
  solvedCount,
  correctSolvedCount,
  totalExercises,
}: {
  lesson: GrammarLesson;
  roadmapContext: ReturnType<typeof getRoadmapContextByTag>;
  solvedCount: number;
  correctSolvedCount: number;
  totalExercises: number;
}) {
  return (
    <section
      aria-labelledby="practice-cta-heading"
      className="studio-feature p-5 sm:p-7 rounded-2xl border border-[#E0E4EF] text-center space-y-4"
    >
      <div className="max-w-md mx-auto space-y-1.5">
        {solvedCount > 0 && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white border border-[#BFDBFE] text-[11px] font-mono font-semibold text-[#2563EB] tabular-nums">
            Tự luyện tại chỗ: {correctSolvedCount}/{totalExercises} câu đúng
          </div>
        )}
        <h2
          id="practice-cta-heading"
          className="text-[18px] sm:text-[21px] font-bold text-[#0F172A]"
        >
          Vận dụng vào phiên luyện Part 5
        </h2>
        <p className="text-[13px] sm:text-[14px] text-[#475569] leading-relaxed">
          Chuyển sang làm phiên luyện Part 5 chính thức về &ldquo;
          {lesson.titleVi}&rdquo; để bổ sung dữ liệu đánh giá độ vững. Bài tự luyện ở trên chỉ lưu trên thiết bị.
        </p>
      </div>

      <div className="pt-1 space-y-3">
        <Link
          href={`/practice/new?topic=${lesson.tagCode}&count=5`}
          className="inline-flex items-center justify-center gap-2 px-7 h-12 rounded-lg text-[15px] font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors focus-visible:outline-2 focus-visible:outline-[#2563EB] focus-visible:outline-offset-2 w-full sm:w-auto"
        >
          <span>Luyện tập ngay 5 câu về chủ điểm này</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>

        {roadmapContext?.nextStep && (
          <div>
            <Link
              href={`/learn/${roadmapContext.nextStep.tagCode}`}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-lg text-[13px] font-semibold text-[#2563EB] hover:underline"
            >
              <span>
                Bước tiếp theo trong lộ trình: Bước{" "}
                {roadmapContext.nextStep.order} —{" "}
                {roadmapContext.nextStep.nameVi}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * Component hiển thị chi tiết một Thì động từ theo bố cục phẳng, bảng c��u trúc 3 thể gọn mắt.
 */
export function TenseCard({
  tense,
  index,
  recallMode,
  focused = false,
}: {
  tense: TenseItem;
  index: number;
  recallMode: boolean;
  focused?: boolean;
}) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="w-6 h-6 rounded bg-[#EFF6FF] text-[#2563EB] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#2563EB] block">
              {tense.nameEn}
            </span>
            <h4 className="text-[16px] sm:text-[17px] font-bold text-[#0F172A] leading-tight mt-0.5">
              {tense.nameVi}
            </h4>
          </div>
        </div>
        <span className="self-start sm:self-auto px-2.5 py-0.5 rounded text-[11px] font-medium bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]">
          {tense.groupVi}
        </span>
      </div>

      {tense.id==="present_simple"?<PresentSimpleStudy recallMode={recallMode} referenceTimeline={<TenseTimeline tense={tense}/>}/>:<TenseMatrixStudy tense={tense} recallMode={recallMode} reference/>}
      {/* Cách dùng và ví dụ (hỗ trợ Ẩn dịch) */}
      <details open className="rounded-xl border border-border-default bg-white p-3 sm:p-4">
        <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold studio-accent">Cách dùng và ví dụ ({tense.usages.length})</summary>
      <div role="region" aria-label="Ví dụ minh họa" className="space-y-3 pt-2">
        {(() => {const usages=tense.usages.map((usage, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border-default bg-bg-page p-3 sm:p-4 space-y-2 text-sm"
          >
            <div className="font-bold text-[#0F172A]">{usage.context}</div>
            <p className="text-[#475569] text-[13px] leading-[1.6]">
              <InlineEnglish text={usage.explanation} enabled="tense"/>
            </p>
            <div className="pt-1 space-y-1">
              <div className="font-medium text-text-primary text-base sm:text-lg leading-relaxed">
                &ldquo;
                <HighlightedExample text={usage.exampleEn} />
                &rdquo;
              </div>
              <RecallableTranslation
                textVi={usage.exampleVi}
                recallMode={recallMode}
              />
            </div>
          </div>
        ));return focused?<ConceptFocus unit="cách dùng" labels={tense.usages.map(u=>u.context)} allLabel="Xem mọi cách dùng">{usages}</ConceptFocus>:usages;})()}
      </div>

      </details>

      <details open={!focused || undefined} className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-secondary">Dấu hiệu và lưu ý khi dùng thì</summary><div className="space-y-3 pb-3">
      {tense.id==="present_perfect"&&<DurationStudy recallMode={recallMode}/>}
      {tense.id==="present_continuous"?<PresentContinuousNotes recallMode={recallMode}/>:<>
      {/* Dấu hiệu nhận biết */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-[#475569] mr-1">
          Dấu hiệu:
        </span>
        {tense.signals.map((sig, sIdx) => (
          <span
            key={sIdx}
            className="px-2 py-0.5 rounded text-[11px] font-mono bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]"
          >
            <InlineEnglish text={sig} enabled="tense"/>
          </span>
        ))}
      </div>

      {tense.stativeVerbNote && (
        <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[12px] text-[#0F172A] flex items-start gap-2">
          <Info
            className="w-4 h-4 shrink-0 text-[#B45309] mt-0.5"
            aria-hidden="true"
          />
          <span className="leading-relaxed"><InlineEnglish text={tense.stativeVerbNote} enabled="tense"/></span>
        </div>
      )}

      <div className="p-3 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[12px] sm:text-[13px] text-[#0F172A] flex items-start gap-2">
        <Lightbulb
          className="w-4 h-4 shrink-0 text-[#2563EB] mt-0.5"
          aria-hidden="true"
        />
        <div>
          <span className="font-bold text-[#2563EB]">Mẹo Part 5: </span>
          <span><InlineEnglish text={tense.toeicTip} enabled="tense"/></span>
        </div>
      </div>
      </>}
      </div></details>
    </div>
  );
}

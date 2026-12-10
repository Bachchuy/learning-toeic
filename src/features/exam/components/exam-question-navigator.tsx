"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import type { ReadingQuestionItem } from "../types";

interface ExamQuestionNavigatorProps {
  questions: ReadingQuestionItem[];
  currentIdx: number;
  userAnswers: Record<string, number>;
  flaggedIds: Set<string>;
  onSelectQuestion: (index: number) => void;
  totalQuestions: number;
}

export function ExamQuestionNavigator({
  questions,
  currentIdx,
  userAnswers,
  flaggedIds,
  onSelectQuestion,
  totalQuestions,
}: ExamQuestionNavigatorProps) {
  const [paletteFilter, setPaletteFilter] = useState<
    "all" | "p5" | "p6" | "p7" | "flagged" | "unanswered"
  >("all");

  const answeredCount = Object.keys(userAnswers).length;

  // Lọc câu hỏi trong Question Palette
  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (paletteFilter === "p5") return q.part === 5;
      if (paletteFilter === "p6") return q.part === 6;
      if (paletteFilter === "p7") return q.part === 7;
      if (paletteFilter === "flagged") return flaggedIds.has(q.id);
      if (paletteFilter === "unanswered") return userAnswers[q.id] === undefined;
      return true;
    });
  }, [questions, paletteFilter, flaggedIds, userAnswers]);

  return (
    <Card className="p-4 bg-white border border-[#E2E8F0] shadow-2xs min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F1F5F9]">
        <div className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
          Điều hướng câu hỏi
        </div>
        <span className="text-[11px] text-[#475569]">
          Đã làm: {answeredCount}/{totalQuestions}
        </span>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-1 pt-2.5 pb-2 text-[11px]">
        {[
          { id: "all", label: "Tất cả" },
          { id: "p5", label: `Part 5 (${questions.filter(q=>q.part===5).length})` },
          { id: "p6", label: `Part 6 (${questions.filter(q=>q.part===6).length})` },
          { id: "p7", label: `Part 7 (${questions.filter(q=>q.part===7).length})` },
          { id: "flagged", label: `Cờ (${flaggedIds.size})` },
          { id: "unanswered", label: `Chưa làm (${totalQuestions - answeredCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={paletteFilter === tab.id}
            onClick={() => setPaletteFilter(tab.id as typeof paletteFilter)}
            className={`min-h-11 px-2 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              paletteFilter === tab.id
                ? "bg-[#2563EB] text-white"
                : "bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Lưới 100 nút bấm câu hỏi */}
      <div className="max-h-[380px] overflow-y-auto pr-1 grid grid-cols-4 sm:grid-cols-5 xl:grid-cols-4 gap-1.5 pt-2">
        {filteredQuestions.map((q) => {
          const originalIndex = questions.findIndex((item) => item.id === q.id);
          const isAnswered = userAnswers[q.id] !== undefined;
          const isCurrent = originalIndex === currentIdx;
          const isFlagged = flaggedIds.has(q.id);

          return (
            <button
              key={q.id}
              type="button"
              aria-current={isCurrent ? "step" : undefined}
              aria-label={`Câu ${q.questionNumber}, ${isAnswered ? "đã làm" : "chưa làm"}${isFlagged ? ", đánh dấu" : ""}`}
              onClick={() => onSelectQuestion(originalIndex)}
              className={`relative min-h-11 rounded-md text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                isCurrent ? "ring-2 ring-[#2563EB] font-bold" : ""
              } ${
                isAnswered
                  ? "bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]"
                  : "bg-white text-[#475569] border border-[#8190A6] hover:bg-[#F8FAFC]"
              }`}
            >
              <span>{q.questionNumber}</span>
              {isFlagged && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#B45309]" />
              )}
            </button>
          );
        })}
      </div>

      {filteredQuestions.length === 0 && <p className="py-3 text-sm text-[#475569]">Không có câu hỏi trong bộ lọc này.</p>}
      {/* Ghi chú chú giải */}
      <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center gap-2 text-[11px] text-[#475569]">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-[#EFF6FF] border border-[#BFDBFE]" />
          <span>Đã làm</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded bg-white border border-[#E2E8F0]" />
          <span>Chưa làm</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#B45309]" />
          <span>Đánh dấu</span>
        </div>
      </div>
    </Card>
  );
}

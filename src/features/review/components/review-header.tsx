"use client";

import Link from "next/link";
import { ArrowLeft, Brain, Eye, HelpCircle, ArrowLeftRight, Mic, Keyboard, Settings, SlidersHorizontal } from "lucide-react";

export type ReviewStudyMode = "typing" | "flashcard" | "quiz" | "reverse_quiz" | "listen_repeat";
const MODES = [
  { id:"typing", label:"Đoán từ", icon:Brain },
  { id:"flashcard", label:"Flashcard", icon:Eye },
  { id:"quiz", label:"Anh → Việt", icon:HelpCircle },
  { id:"reverse_quiz", label:"Việt → Anh", icon:ArrowLeftRight },
  { id:"listen_repeat", label:"Nghe & nói", icon:Mic },
] as const;

interface ReviewHeaderProps {
  currentMode: ReviewStudyMode;
  onSelectMode: (mode: ReviewStudyMode) => void;
  currentIndex: number;
  totalCards: number;
  completedCards?: number;
  currentTurn?: number;
  totalTurns?: number;
  progressPct?: number;
  notebookName?: string;
  topicName?: string;
  onOpenShortcuts: () => void;
  onOpenSettings: () => void;
  onOpenSetup?: () => void;
  disabled?: boolean;
}

const toolClass = "inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-[#8190A6] bg-white text-[#475569] hover:bg-[#F1F5F9] disabled:opacity-50 disabled:cursor-not-allowed";

export function ReviewHeader({
  currentMode, onSelectMode, currentIndex, totalCards, completedCards = 0,
  currentTurn, totalTurns, progressPct: customProgressPct, notebookName, topicName,
  onOpenShortcuts, onOpenSettings, onOpenSetup, disabled = false,
}: ReviewHeaderProps) {
  const progressPct = customProgressPct ?? (totalCards ? Math.min(100, Math.round(completedCards / totalCards * 100)) : 0);
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-7xl space-y-3 px-3 py-3 sm:px-6">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Link href="/vocab" aria-label="Quay lại sổ từ" className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-[#475569] hover:bg-[#F1F5F9]">
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#2563EB]">Phiên ôn FSRS</p>
              <p className="truncate text-sm font-bold text-[#0F172A]" title={topicName || notebookName}>{topicName || notebookName || "Tổng hợp từ vựng"}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-1.5">
            {onOpenSetup && <button type="button" aria-label="Tùy chỉnh phiên ôn" title="Tùy chỉnh phiên ôn" disabled={disabled} onClick={onOpenSetup} className={toolClass}><SlidersHorizontal className="size-4" aria-hidden="true" /></button>}
            <button type="button" aria-label="Phím tắt" title="Phím tắt" onClick={onOpenShortcuts} className={toolClass+" hidden sm:inline-flex"}><Keyboard className="size-4" aria-hidden="true" /></button>
            <button type="button" aria-label="Cài đặt ôn tập" title="Cài đặt ôn tập" onClick={onOpenSettings} className={toolClass}><Settings className="size-4" aria-hidden="true" /></button>
          </div>
        </div>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 lg:hidden">
            <label htmlFor="review-mode" className="shrink-0 text-xs font-medium text-[#475569]">Chế độ</label>
            <select id="review-mode" value={currentMode} disabled={disabled} onChange={e => onSelectMode(e.target.value as ReviewStudyMode)}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-[#8190A6] bg-white px-3 text-base text-[#0F172A]">
              {MODES.map(mode => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
            </select>
            <button type="button" aria-label="Phím tắt" onClick={onOpenShortcuts} className={toolClass+" sm:hidden"}><Keyboard className="size-4" aria-hidden="true" /></button>
          </div>
          <div role="group" aria-label="Chế độ học" className="hidden flex-wrap gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 lg:flex">
            {MODES.map(mode => {
              const Icon = mode.icon;
              const active = currentMode === mode.id;
              return <button key={mode.id} type="button" aria-pressed={active} disabled={disabled} onClick={()=>onSelectMode(mode.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-xs font-semibold ${active?"bg-[#EFF6FF] text-[#1D4ED8]":"text-[#475569] hover:bg-white"}`}>
                <Icon className="size-4" aria-hidden="true" /> {mode.label}
              </button>;
            })}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#475569] lg:gap-4">
            <span>Hoàn tất phiên <strong className="font-mono text-[#0F172A]">{completedCards}/{totalCards}</strong></span>
            <span>Lượt <strong className="font-mono text-[#0F172A]">{currentTurn ?? (totalCards?currentIndex+1:0)}/{totalTurns ?? totalCards}</strong></span>
          </div>
        </div>
        <div role="progressbar" aria-label="Tiến độ phiên ôn" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressPct} className="h-2 overflow-hidden rounded-full bg-[#F1F5F9]">
          <div className="h-full rounded-full bg-[#2563EB]" style={{width:`${progressPct}%`}} />
        </div>
      </div>
    </header>
  );
}

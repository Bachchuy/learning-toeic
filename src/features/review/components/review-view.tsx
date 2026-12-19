"use client";

import { useState, useCallback, useTransition, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCircle2,
  Sparkles,
  BookOpen,
  ChevronRight,
  ArrowRight,
  RotateCcw,
  Folder,
  Loader2,
  FileText,
  Briefcase,
  TrendingUp,
  CreditCard,
  ShoppingBag,
  Plane,
  UtensilsCrossed,
  Cpu,
  GraduationCap,
  Users,
} from "lucide-react";
import type { ReviewCardItem, ReviewSessionSummary, ReviewTopicInfo } from "../types";
import type { Notebook } from "@/features/vocab/types";
import { submitCardRatingAction, getReviewCardsAction } from "../actions";
import { isRatingAllowed, type RecallEvidence } from "@/core/review-evidence";
import type {ReviewWorkload} from "@/core/review-workload";
import {ReviewWorkloadPanel} from "./review-workload-panel";
import { buildReviewFilterKey, buildReviewUrl } from "../review-config";
import { ReviewHeader, type ReviewStudyMode } from "./review-header";
import { ShortcutsModal } from "./shortcuts-modal";
import { ReviewSettingsModal, type ReviewSettings } from "./review-settings-modal";
import { ReviewSetupModal } from "./review-setup-modal";
import { TypingModeCard } from "./typing-mode-card";
import { FlashcardModeCard } from "./flashcard-mode-card";
import { QuizModeCard } from "./quiz-mode-card";
import { SpeakingModeCard } from "./speaking-mode-card";

interface ReviewViewProps {
  filterKey?: string;
  initialCards: ReviewCardItem[];
  initialLoadError?: string;
  nextDueFormatted?: string;
  totalCardsCount?: number;
  notebookName?: string;
  topicName?: string;
  notebookId?: string;
  currentTopic?: string;
  currentLimit?: number;
  currentStudyAll?: boolean;
  currentNewOnly?:boolean;
  workload?:ReviewWorkload;
  currentExcludeDeck?: string;
  notebooks?: Notebook[];
  topics?: ReviewTopicInfo[];
}

export function ReviewView({
  filterKey,
  initialCards,
  initialLoadError,
  nextDueFormatted,
  totalCardsCount = 0,
  notebookName,
  topicName,
  notebookId,
  currentTopic,
  currentLimit = 15,
  currentStudyAll = false,
  currentNewOnly = false,
  workload,
  currentExcludeDeck,
  notebooks = [],
  topics = [],
}: ReviewViewProps) {
  const router = useRouter();
  const [isNavigating, startNavigation] = useTransition();
  const [pendingTopicLabel, setPendingTopicLabel] = useState<string | null>(null);

  // Nguồn sự thật thống nhất theo URL/props (tránh lệch state cục bộ so với URL)
  const activeTopic = currentTopic || topicName || "";
  const resolvedFilterKey =
    filterKey ??
    buildReviewFilterKey({
      notebookId,
      topic: activeTopic || undefined,
      limit: currentLimit,
      studyAll: currentStudyAll,
      newOnly:currentNewOnly,
      excludeDeck: currentExcludeDeck,
    });

  const [queue, setQueue] = useState<ReviewCardItem[]>(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedMode, setCurrentMode] = useState<ReviewStudyMode>("typing");
  const currentMode = currentStudyAll || selectedMode==="typing" || selectedMode==="flashcard" ? selectedMode : "typing";
  const [exposedTurn,setExposedTurn]=useState<string|null>(null);
  const [isLoadingTopic, setIsLoadingTopic] = useState(false);
  const [isMobileTopicsOpen, setIsMobileTopicsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(initialLoadError);
  const ratingInFlight = useRef(false);

  // Phân biệt rạch ròi giữa THẺ DUY NHẤT (Unique Cards) và LƯỢT DUYỆT (Review Turns)
  // Tổng số thẻ duy nhất trong phiên ôn hiện tại (mẫu số cố định, không bị phình to khi bấm Lại)
  const [totalSessionCards, setTotalSessionCards] = useState<number>(() => initialCards.length);
  // Tập hợp các thẻ đã hoàn tất lượt đánh giá trong phiên, không phải mastery
  const [completedCardIds, setCompletedCardIds] = useState<Set<string>>(() => new Set<string>());

  // Phím tắt bàn phím hỗ trợ WCAG 2.1 AA (§5.9 & D-22): "Space" lật thẻ, "1", "2", "3", "4" chấm thẻ FSRS
  // Đã được tích hợp phân tầng trong FlashcardModeCard, QuizModeCard và ShortcutsModal
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSetupOpen, setIsSetupOpen] = useState(false);

  // Settings
  const [settings, setSettings] = useState<ReviewSettings>({
    autoPlayAudio: false,
    typoTolerance: true,
    audioSpeed: 1.0,
  });

  // Thống kê kết quả phiên ôn tập của chủ đề hiện tại
  const [sessionSummary, setSessionSummary] = useState<ReviewSessionSummary>({
    totalReviewed: 0,
    ratingsDistribution: { again: 0, hard: 0, good: 0, easy: 0 },
  });

  const [isSessionComplete, setIsSessionComplete] = useState(false);

  const [prevFilterKey, setPrevFilterKey] = useState<string>(resolvedFilterKey);

  // Đồng bộ lại queue khi bộ lọc (notebookId / topic / limit / studyAll / excludeDeck) thay đổi trên cùng trang đã mount
  if (prevFilterKey !== resolvedFilterKey) {
    setPrevFilterKey(resolvedFilterKey);
    setQueue(initialCards);
    setTotalSessionCards(initialCards.length);
    setCompletedCardIds(new Set<string>());
    setCurrentIndex(0);
    setIsSessionComplete(false);
    setRatingError(null);
    setPendingTopicLabel(null);
    setSessionSummary({
      totalReviewed: 0,
      ratingsDistribution: { again: 0, hard: 0, good: 0, easy: 0 },
    });
  }

  const currentCard: ReviewCardItem | undefined = queue[currentIndex];
  const turnKey=currentCard?`${resolvedFilterKey}:${currentCard.id}:${currentIndex}`:null;
  function selectMode(mode:ReviewStudyMode){
    if(mode===currentMode || (!currentStudyAll&&mode!=="typing"&&mode!=="flashcard"))return;
    if(turnKey)setExposedTurn(turnKey);
    setCurrentMode(mode);
  }

  // Ôn lại cấu hình hiện tại (ưu tiên điều hướng URL nếu chưa bật studyAll, hoặc nạp lại tại chỗ nếu URL đã khớp)
  const handleReplayCurrentSession = (forceStudyAll = true) => {
    const targetConfig = {
      notebookId,
      topic: activeTopic || undefined,
      limit: currentLimit,
      studyAll: forceStudyAll,
      newOnly:!forceStudyAll&&currentNewOnly,
      excludeDeck: currentExcludeDeck,
    };
    const targetKey = buildReviewFilterKey(targetConfig);

    setIsMobileTopicsOpen(false);
    setRatingError(null);

    if (targetKey !== resolvedFilterKey) {
      setPendingTopicLabel(activeTopic || null);
      startNavigation(() => {
        router.push(buildReviewUrl(targetConfig));
      });
      return;
    }

    setIsLoadingTopic(true);
    setIsSessionComplete(false);
    startTransition(async () => {
      try {
        const res = await getReviewCardsAction(targetConfig);
        if (res.error) { setLoadError(res.error); return; }
        setLoadError(undefined);
        setQueue(res.cards);
        setTotalSessionCards(res.cards.length);
        setCompletedCardIds(new Set<string>());
        setCurrentIndex(0);
        setSessionSummary({
          totalReviewed: 0,
          ratingsDistribution: { again: 0, hard: 0, good: 0, easy: 0 },
        });
      } catch (err) {
        console.error("Lỗi khi tải lại phiên ôn tập:", err);
        setRatingError("Không thể tải lại phiên ôn tập. Vui lòng thử lại.");
      } finally {
        setIsLoadingTopic(false);
      }
    });
  };

  // Chuyển sang chủ đề khác qua URL (giữ nguồn sự thật thống nhất với ReviewSetupModal)
  const handleSelectTopic = (selectedName: string) => {
    setIsMobileTopicsOpen(false);

    if (selectedName === activeTopic) {
      if (queue.length > 0 && !isSessionComplete) return;
      handleReplayCurrentSession(currentStudyAll);
      return;
    }

    const targetConfig = {
      notebookId,
      topic: selectedName || undefined,
      limit: currentLimit,
      studyAll: currentStudyAll,
      newOnly:currentNewOnly,
      excludeDeck: currentExcludeDeck,
    };
    setRatingError(null);
    setPendingTopicLabel(selectedName || null);
    startNavigation(() => {
      router.push(buildReviewUrl(targetConfig));
    });
  };

  // Tìm chủ đề kế tiếp để học liên tục
  const activeTopicIndex = topics.findIndex((t) => t.name === activeTopic);
  const nextTopic =
    activeTopicIndex >= 0 && activeTopicIndex + 1 < topics.length
      ? topics[activeTopicIndex + 1]
      : null;

  // Xử lý gửi đánh giá thẻ (1=Again, 2=Hard, 3=Good, 4=Easy)
  const handleRate = useCallback(
    (rating: 1 | 2 | 3 | 4, evidence?: RecallEvidence) => {
      if (!currentCard || isPending || ratingInFlight.current) return;
      if(!currentStudyAll&&(!evidence||!isRatingAllowed(evidence,rating)))return;
      ratingInFlight.current = true;

      setRatingError(null);

      startTransition(async () => {
        try {
          // Explicit free practice never calls the scheduling mutation.
          const res: Awaited<ReturnType<typeof submitCardRatingAction>> = currentStudyAll
            ? { success: true }
            : await submitCardRatingAction(currentCard.id, rating, currentCard.reps, evidence!);

          if (!res.success) {
            setRatingError(res.error || "Không thể chấm thẻ lúc này.");
            return;
          }

          // Cập nhật thống kê phân bổ đánh giá
          setSessionSummary((prev) => {
            const dist = { ...prev.ratingsDistribution };
            if (rating === 1) dist.again += 1;
            if (rating === 2) dist.hard += 1;
            if (rating === 3) dist.good += 1;
            if (rating === 4) dist.easy += 1;
            return {
              totalReviewed: prev.totalReviewed + 1,
              ratingsDistribution: dist,
              earliestNextDue: res.nextDue && (!prev.earliestNextDue || res.nextDue < prev.earliestNextDue) ? res.nextDue : prev.earliestNextDue,
            };
          });

          // A committed scheduled turn is complete for this session, not proof of mastery.
          // Future learning steps return only when due; no immediate requeue.
          setCompletedCardIds((prev) => new Set(prev).add(currentCard.id));
          const nextIndex = currentIndex + 1;
          if (nextIndex < queue.length) {
            setCurrentIndex(nextIndex);
          } else {
            setIsSessionComplete(true);
          }
        } catch (err) {
          console.error("Lỗi khi gửi đánh giá FSRS:", err);
          setRatingError("Lỗi kết nối khi lưu đánh giá. Vui lòng chấm lại.");
        } finally {
          ratingInFlight.current = false;
        }
      });
    },
    [currentCard, isPending, currentIndex, queue.length, currentStudyAll]
  );

  // Format thời điểm kế tiếp
  const formatTimeDue = (isoString?: string) => {
    if (!isoString) return nextDueFormatted || "Chưa xác định";
    const d = new Date(isoString);
    return d.toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Phân biệt rạch ròi giữa THẺ DUY NHẤT (Unique Cards) và LƯỢT DUYỆT (Review Turns)
  // 1. Thẻ duy nhất: Cố định mẫu số theo kích thước phiên ban đầu, tử số là số thẻ đã xử lý
  const totalUniqueCards = totalSessionCards > 0 ? totalSessionCards : queue.length;
  const completedCardsCount = isSessionComplete
    ? totalUniqueCards
    : Math.min(totalUniqueCards, completedCardIds.size);

  // 2. Lượt duyệt: vị trí trong hàng đợi hiện tại
  const currentTurn = queue.length > 0 ? Math.min(currentIndex + 1, queue.length) : 0;
  const totalTurns = queue.length;

  // 3. Tiến độ phiên: tỷ lệ thẻ đã xử lý, không đo độ ghi nhớ dài hạn
  const progressPct =
    totalUniqueCards > 0
      ? isSessionComplete
        ? 100
        : Math.min(100, Math.round((completedCardsCount / totalUniqueCards) * 100))
      : 0;

  return (
    <div className="flex min-h-dvh flex-col bg-bg-page">
      {/* 1. Header Đa Năng 5 Chế độ kèm Điều hướng */}
      <ReviewHeader
        practiceOnly={currentStudyAll}
        newOnly={currentNewOnly}
        currentMode={currentMode}
        onSelectMode={selectMode}
        disabled={isPending || isNavigating || isLoadingTopic}
        currentIndex={currentIndex}
        totalCards={totalUniqueCards}
        completedCards={completedCardsCount}
        currentTurn={currentTurn}
        totalTurns={totalTurns}
        progressPct={progressPct}
        notebookName={notebookName}
        topicName={activeTopic || undefined}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenSetup={() => setIsSetupOpen(true)}
      />

      {topics.length > 0 && <div className="mx-auto w-full max-w-2xl px-3 pt-3 sm:px-0">
        <div className="rounded-lg border border-border-default bg-white">
          <button type="button" aria-expanded={isMobileTopicsOpen} aria-controls="review-topics" onClick={()=>setIsMobileTopicsOpen(v=>!v)} disabled={isPending || isNavigating || isLoadingTopic} className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-text-primary">
            <span className="flex min-w-0 items-center gap-2"><Folder className="size-4 shrink-0 text-primary" aria-hidden="true"/><span className="break-words">Chủ đề: {activeTopic || "Tổng hợp"}</span></span>
            <span className="flex shrink-0 items-center gap-1 text-xs font-normal text-text-secondary">{topics.length} chủ đề <ChevronRight className={`size-4 ${isMobileTopicsOpen?"rotate-90":""}`} aria-hidden="true"/></span>
          </button>
          <div id="review-topics" hidden={!isMobileTopicsOpen} className="border-t border-border-default px-2 pt-2">
          <div className="max-h-64 overflow-y-auto space-y-1 pb-2">
            {topics.length === 0 ? (
              <div className="p-4 text-center text-xs text-text-secondary">
                Chưa có danh sách chủ đề
              </div>
            ) : (
              topics.map((t) => {
                const isSelected = t.name === activeTopic;
                const isFinished =
                  t.learnedCount !== undefined &&
                  t.learnedCount >= t.totalCount &&
                  t.totalCount > 0;
                const TopicIcon = getTopicLucideIcon(t.name);

                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => handleSelectTopic(t.name)}
                    aria-pressed={isSelected}
                    disabled={isPending || isNavigating || isLoadingTopic}
                    className={`w-full min-h-11 flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-primary-subtle text-primary font-medium"
                        : "text-slate-600 hover:bg-slate-100/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TopicIcon
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? "text-primary" : "text-text-secondary"
                        }`}
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-xs sm:text-[13px] break-words ${
                            isSelected ? "text-primary font-semibold" : "text-slate-900 font-medium"
                          }`}
                        >
                          {t.name}
                        </div>
                        <div
                          className={`text-[11px] font-mono mt-0.5 ${
                            isSelected ? "text-text-secondary" : "text-text-secondary"
                          }`}
                        >
                          {t.learnedCount || 0}/{t.totalCount} thẻ
                        </div>
                      </div>
                    </div>

                    {isFinished && (
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          </div>
        </div>
      </div>}

      <div className="mx-auto w-full max-w-2xl flex-1 px-3 py-3 sm:px-0">
        {/* CỘT PHẢI: VÙNG HỌC TẬP CHÍNH CỦA CHỦ ĐỀ */}
        <section aria-label="Nội dung ôn tập" className="min-w-0 flex-1 w-full flex flex-col items-center">
          {workload&&!currentStudyAll&&!currentNewOnly&&<details className="mb-3 w-full rounded-xl border border-border-default bg-white p-3"><summary className="cursor-pointer text-sm font-semibold">Xem lịch học và 7 ngày tới (ảnh chụp lúc mở phiên)</summary><div className="pt-3"><ReviewWorkloadPanel workload={workload} newHref={buildReviewUrl({notebookId,topic:activeTopic||undefined,limit:10,studyAll:false,newOnly:true,excludeDeck:currentExcludeDeck})}/></div></details>}
          {currentNewOnly&&<p className="mb-3 w-full rounded-lg border border-border-default bg-white p-3 text-sm">Khởi tạo lịch FSRS cho thẻ mới · tối đa 20 thẻ mỗi phiên. Nên học có hướng dẫn trước.</p>}
          {currentStudyAll ? <div role="status" className="mb-3 w-full rounded-lg border border-border-default bg-white p-3 text-sm font-semibold text-text-primary">Luyện tập tự do · Không ghi lượt ôn hoặc thay đổi lịch FSRS.</div> : <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-2 rounded-lg border border-border-default bg-white p-3 text-sm"><span>{currentNewOnly?"Khởi tạo lịch · Gõ từ hoặc tự đánh giá flashcard":"Ôn theo lịch · Gõ từ hoặc tự đánh giá flashcard"}</span><Link className="font-semibold text-primary underline" href={buildReviewUrl({notebookId,topic:activeTopic||undefined,limit:currentLimit,studyAll:true,excludeDeck:currentExcludeDeck})}>Trắc nghiệm / nghe nói (luyện tự do)</Link></div>}
          {ratingError && (
            <div role="alert" className="w-full max-w-2xl mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between">
              <span>{ratingError}</span>
              <button
                type="button"
                onClick={() => setRatingError(null)}
                className="font-bold underline ml-2 cursor-pointer"
              >
                Đóng
              </button>
            </div>
          )}

          {/* TRẠNG THÁI: Đang nạp thẻ của chủ đề mới */}
          {isLoadingTopic || isNavigating ? (
            <div className="w-full max-w-2xl bg-white rounded-xl border border-[#E2E8F0] p-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
              <div className="text-sm font-semibold text-[#0F172A]">
                {pendingTopicLabel ?? activeTopic
                  ? `Đang nạp từ vựng chủ đề "${pendingTopicLabel ?? activeTopic}"...`
                  : "Đang nạp từ vựng..."}
              </div>
            </div>
          ) : loadError ? (
            <div className="w-full max-w-2xl rounded-lg border border-[#E2E8F0] bg-white p-6 space-y-4">
              <h1 className="text-xl font-bold text-[#0F172A]">Chưa tải được phiên ôn</h1>
              <p role="alert" className="text-sm text-[#BE123C]">{loadError}</p>
              <button type="button" onClick={() => handleReplayCurrentSession(currentStudyAll)} className="min-h-12 rounded-lg bg-[#2563EB] px-5 text-sm font-semibold text-white">Thử lại</button>
            </div>
          ) : isSessionComplete ? (
            /* TRẠNG THÁI: Hoàn thành chủ đề */
            <div className="w-full max-w-2xl bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8 space-y-6 text-center animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 mx-auto flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                  {currentStudyAll ? "Hoàn thành phiên luyện tự do!" : currentNewOnly ? "Hoàn thành phiên khởi tạo lịch!" : "Hoàn thành phiên ôn tập!"}
                </h1>
                <p className="text-sm text-[#475569]">
                  {currentStudyAll ? <>Bạn vừa hoàn tất {sessionSummary.totalReviewed} lượt luyện tự do. Lịch ôn FSRS không thay đổi.</> : <>Bạn vừa hoàn tất {sessionSummary.totalReviewed} lượt ôn theo lịch FSRS. Trong các thẻ vừa ôn, hạn gần nhất: <span className="font-semibold text-slate-800">{formatTimeDue(sessionSummary.earliestNextDue)}</span>.</>}
                </p>
              </div>

              {activeTopic&&<p className="text-sm text-text-secondary">Chủ đề: {activeTopic} · Hoàn thành phiên không có nghĩa đã thành thạo toàn bộ chủ đề.</p>}
              {/* Bảng phân bổ kết quả chấm điểm */}
              <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-4">
                <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200/80 text-center">
                  <div className="text-[11px] font-mono font-semibold text-rose-700">Lại</div>
                  <div className="text-lg font-bold text-rose-900 mt-0.5">
                    {sessionSummary.ratingsDistribution.again}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-center">
                  <div className="text-[11px] font-mono font-semibold text-amber-700">Khó</div>
                  <div className="text-lg font-bold text-amber-900 mt-0.5">
                    {sessionSummary.ratingsDistribution.hard}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-center">
                  <div className="text-[11px] font-mono font-semibold text-emerald-700">Tốt</div>
                  <div className="text-lg font-bold text-emerald-900 mt-0.5">
                    {sessionSummary.ratingsDistribution.good}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200/80 text-center">
                  <div className="text-[11px] font-mono font-semibold text-blue-700">Dễ</div>
                  <div className="text-lg font-bold text-blue-900 mt-0.5">
                    {sessionSummary.ratingsDistribution.easy}
                  </div>
                </div>
              </div>

              {/* Nút chuyển chủ đề tiếp theo */}
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
                {nextTopic ? (
                  <button
                    type="button"
                    onClick={() => handleSelectTopic(nextTopic.name)}
                    className="w-full sm:w-auto px-6 h-11 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                  >
                    <span>Học chủ đề tiếp: &ldquo;{nextTopic.name}&rdquo;</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <Link
                    href="/vocab"
                    className="w-full sm:w-auto px-6 h-11 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center justify-center gap-2 shadow-xs"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Quay lại kho bộ thẻ</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => handleReplayCurrentSession(true)}
                  className="w-full sm:w-auto px-6 h-11 rounded-xl text-xs font-semibold bg-white border border-[#8190A6] text-[#0F172A] hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-slate-500" />
                  <span>Luyện tự do (không đổi lịch)</span>
                </button>
              </div>
            </div>
          ) : queue.length === 0 ? (
            /* TRẠNG THÁI: Phiên không có thẻ đến hạn (Phân biệt 2 trường hợp: Đã có thẻ trong sổ vs Chưa nạp sổ nào) */
            <div className="w-full max-w-2xl bg-white rounded-xl border border-[#E2E8F0] p-8 sm:p-10 text-center space-y-5">
              {totalCardsCount > 0 ? (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#0F172A]">
                      {currentNewOnly?"Không còn thẻ mới đủ điều kiện khởi tạo lịch":activeTopic
                        ? `Chủ đề "${activeTopic}" không có thẻ đến hạn lúc này`
                        : "Không có thẻ đến hạn lúc này"}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                      Hiện có{" "}
                      <span className="font-mono font-bold text-[#0F172A]">
                        {totalCardsCount}
                      </span>{" "}
                      thẻ từ vựng trong phạm vi này
                      {nextDueFormatted
                        ? ` (lịch ôn kế tiếp: ${nextDueFormatted})`
                        : ""}
                      . Bạn có thể bấm <strong className="text-[#0F172A]">Ôn lại trước hạn</strong> để luyện tự do mà không thay đổi lịch FSRS.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleReplayCurrentSession(true)}
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold cursor-pointer shadow-xs inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>
                        Ôn lại trước hạn ({Math.min(currentLimit || 15, totalCardsCount)} thẻ)
                      </span>
                    </button>

                    {nextTopic && (
                      <button
                        type="button"
                        onClick={() => handleSelectTopic(nextTopic.name)}
                        className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-[#8190A6] text-[#0F172A] hover:bg-[#F8FAFC] text-xs sm:text-sm font-semibold cursor-pointer shadow-xs inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Chuyển sang &ldquo;{nextTopic.name}&rdquo;</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    <Link
                      href="/vocab"
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-[#475569]" />
                      <span>Quay lại Sổ từ vựng</span>
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE] mx-auto flex items-center justify-center">
                    <BookOpen className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#0F172A]">
                      Chưa có thẻ từ vựng nào để ôn tập
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
                      Bạn chưa nạp bộ thẻ hoặc chưa lưu từ vựng nào vào sổ cá nhân. Hãy mở Sổ từ vựng và bấm <strong className="text-[#0F172A]">Nạp &amp; Ôn tập</strong> trên một bộ thẻ TOEIC chuẩn để bắt đầu ngay.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <Link
                      href="/vocab"
                      className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-xs inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Khám phá &amp; Nạp bộ thẻ từ vựng</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          ) : currentCard ? (
            /* TRẠNG THÁI: Học thẻ theo đúng mode */
            <div className="w-full max-w-2xl flex flex-col items-center">
              {/* Chế độ 1: 🧠 Đoán từ (Typing active recall) */}
              {currentMode === "typing" && (
                <TypingModeCard
                  key={`${currentCard.id}-${currentIndex}`}
                  card={currentCard}
                  onCardCompleted={handleRate}
                  practiceOnly={currentStudyAll}
                  priorExposure={turnKey!==null&&exposedTurn===turnKey}
                  autoPlayAudio={settings.autoPlayAudio}
                  audioSpeed={settings.audioSpeed}
                />
              )}

              {/* Chế độ 2: 👁️ Flashcard (Lật thẻ truyền thống) */}
              {currentMode === "flashcard" && (
                <FlashcardModeCard
                  key={`${currentCard.id}-${currentIndex}`}
                  card={currentCard}
                  onRateCard={handleRate}
                  practiceOnly={currentStudyAll}
                  priorExposure={turnKey!==null&&exposedTurn===turnKey}
                  isPending={isPending}
                  autoPlayAudio={settings.autoPlayAudio}
                />
              )}

              {/* Chế độ 3: ❓ Trắc nghiệm (EN -> VI) */}
              {currentMode === "quiz" && (
                <QuizModeCard
                  key={`${currentCard.id}-quiz-${currentIndex}`}
                  card={currentCard}
                  allCards={queue}
                  mode="en_to_vi"
                  onCardCompleted={handleRate}
                  autoPlayAudio={settings.autoPlayAudio}
                />
              )}

              {/* Chế độ 4: ⇄ Trắc nghiệm đảo (VI -> EN) */}
              {currentMode === "reverse_quiz" && (
                <QuizModeCard
                  key={`${currentCard.id}-reverse-quiz-${currentIndex}`}
                  card={currentCard}
                  allCards={queue}
                  mode="vi_to_en"
                  onCardCompleted={handleRate}
                  autoPlayAudio={settings.autoPlayAudio}
                />
              )}

              {/* Chế độ 5: 🎙️ Lặp lại (Phát âm & Shadowing) */}
              {currentMode === "listen_repeat" && (
                <SpeakingModeCard
                  key={`${currentCard.id}-${currentIndex}`}
                  card={currentCard}
                  onCardCompleted={handleRate}
                  audioSpeed={settings.audioSpeed}
                />
              )}
            </div>
          ) : null}
        </section>
      </div>

      {/* 3. Modals */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <ReviewSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={(newSettings) =>
          setSettings((prev) => ({ ...prev, ...newSettings }))
        }
      />

      <ReviewSetupModal
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
        notebooks={notebooks}
        topics={topics}
        currentNotebookId={notebookId}
        currentTopic={activeTopic || undefined}
        currentLimit={currentLimit}
        currentStudyAll={currentStudyAll}
        currentNewOnly={currentNewOnly}
        currentExcludeDeck={currentExcludeDeck}
      />
    </div>
  );
}

/**
 * Trả về icon đơn sắc Lucide thanh lịch và nhất quán cho từng chủ điểm
 */
function getTopicLucideIcon(name: string) {
  const lower = name.toLowerCase();
  if (
    lower.includes("ai") ||
    lower.includes("machine learning") ||
    lower.includes("data") ||
    lower.includes("frontend") ||
    lower.includes("web") ||
    lower.includes("api") ||
    lower.includes("code") ||
    lower.includes("devops") ||
    lower.includes("cloud") ||
    lower.includes("server")
  ) {
    return Cpu;
  }
  if (
    lower.includes("hợp đồng") ||
    lower.includes("contract") ||
    lower.includes("luật") ||
    lower.includes("testing") ||
    lower.includes("qa") ||
    lower.includes("debug")
  ) {
    return FileText;
  }
  if (lower.includes("tiếp thị") || lower.includes("market") || lower.includes("quảng cáo")) {
    return TrendingUp;
  }
  if (
    lower.includes("tài chính") ||
    lower.includes("ngân hàng") ||
    lower.includes("finance") ||
    lower.includes("accounting")
  ) {
    return CreditCard;
  }
  if (lower.includes("gia đình") || lower.includes("family")) {
    return Users;
  }
  if (lower.includes("trường") || lower.includes("học") || lower.includes("school")) {
    return GraduationCap;
  }
  if (
    lower.includes("công việc") ||
    lower.includes("work") ||
    lower.includes("office") ||
    lower.includes("nghề") ||
    lower.includes("job") ||
    lower.includes("career")
  ) {
    return Briefcase;
  }
  if (lower.includes("ăn") || lower.includes("uống") || lower.includes("food") || lower.includes("dining")) {
    return UtensilsCrossed;
  }
  if (lower.includes("du lịch") || lower.includes("travel") || lower.includes("hotel")) {
    return Plane;
  }
  if (lower.includes("mua sắm") || lower.includes("shop")) {
    return ShoppingBag;
  }
  return Folder;
}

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
  X,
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
      excludeDeck: currentExcludeDeck,
    });

  const [queue, setQueue] = useState<ReviewCardItem[]>(initialCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentMode, setCurrentMode] = useState<ReviewStudyMode>("typing");
  const [isLoadingTopic, setIsLoadingTopic] = useState(false);
  const [isMobileTopicsOpen, setIsMobileTopicsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(initialLoadError);
  const ratingInFlight = useRef(false);

  // Phân biệt rạch ròi giữa THẺ DUY NHẤT (Unique Cards) và LƯỢT DUYỆT (Review Turns)
  // Tổng số thẻ duy nhất trong phiên ôn hiện tại (mẫu số cố định, không bị phình to khi bấm Lại)
  const [totalSessionCards, setTotalSessionCards] = useState<number>(() => initialCards.length);
  // Tập hợp các thẻ đã ghi nhớ thành công (Good/Easy và không bị re-queue học ngắn hạn)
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

  // Ôn lại cấu hình hiện tại (ưu tiên điều hướng URL nếu chưa bật studyAll, hoặc nạp lại tại chỗ nếu URL đã khớp)
  const handleReplayCurrentSession = (forceStudyAll = true) => {
    const targetConfig = {
      notebookId,
      topic: activeTopic || undefined,
      limit: currentLimit,
      studyAll: forceStudyAll,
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
      handleReplayCurrentSession(true);
      return;
    }

    const targetConfig = {
      notebookId,
      topic: selectedName || undefined,
      limit: currentLimit,
      studyAll: currentStudyAll,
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
    (rating: 1 | 2 | 3 | 4) => {
      if (!currentCard || isPending || ratingInFlight.current) return;
      ratingInFlight.current = true;

      setRatingError(null);

      startTransition(async () => {
        try {
          const res = await submitCardRatingAction(currentCard.id, rating);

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

          // Cập nhật tập hợp thẻ đã thuộc thành công (Mastered Cards)
          // Nếu đánh giá tốt (Good 3 / Easy 4) và không phải bước học ngắn hạn (< 15 phút),
          // thẻ được công nhận đã hoàn thành phiên. Nếu chọn Lại (1) hoặc học ngắn hạn,
          // loại bỏ khỏi completedCardIds để tiếp tục học củng cố.
          if (rating !== 1 && !res.isShortTermLearningStep) {
            setCompletedCardIds((prev) => new Set(prev).add(currentCard.id));
          } else {
            setCompletedCardIds((prev) => {
              const next = new Set(prev);
              next.delete(currentCard.id);
              return next;
            });
          }

          // Xử lý hàng đợi OQ-2: Nếu chọn Again (1) hoặc đang ở bước học ngắn hạn,
          // xếp lại thẻ vào cuối hàng đợi kèm previews FSRS vừa cập nhật để hiển thị khoảng lặp chính xác
          if (rating === 1 || res.isShortTermLearningStep) {
            const refreshedCard: ReviewCardItem = {
              ...currentCard,
              previews: res.updatedPreviews ?? currentCard.previews,
            };
            setQueue((prevQueue) => [...prevQueue, refreshedCard]);
          }

          // Chuyển sang thẻ tiếp theo
          const nextIndex = currentIndex + 1;
          if (nextIndex < queue.length || rating === 1 || res.isShortTermLearningStep) {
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
    [currentCard, isPending, currentIndex, queue.length]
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
  // 1. Thẻ duy nhất: Cố định mẫu số theo kích thước phiên ban đầu, tử số là số thẻ đã thuộc thành công
  const totalUniqueCards = totalSessionCards > 0 ? totalSessionCards : queue.length;
  const completedCardsCount = isSessionComplete
    ? totalUniqueCards
    : Math.min(totalUniqueCards, completedCardIds.size);

  // 2. Lượt duyệt: Tăng dần theo hàng đợi FSRS (khi bấm 'Lại' thì thêm lượt)
  const currentTurn = queue.length > 0 ? Math.min(currentIndex + 1, queue.length) : 0;
  const totalTurns = queue.length;

  // 3. Tiến độ thực tế (Mastery Progress): Chỉ tăng tịnh tiến theo thẻ đã thuộc, không bị tụt lùi khi thêm lượt
  const progressPct =
    totalUniqueCards > 0
      ? isSessionComplete
        ? 100
        : Math.min(100, Math.round((completedCardsCount / totalUniqueCards) * 100))
      : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* 1. Header Đa Năng 5 Chế độ kèm Điều hướng */}
      <ReviewHeader
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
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

      {/* Nút mở danh sách chủ đề trên Mobile */}
      <div className="lg:hidden bg-white border-b border-[#E2E8F0] px-4 py-2.5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsMobileTopicsOpen(true)}
          className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg cursor-pointer"
        >
          <Folder className="w-3.5 h-3.5 text-blue-600" />
          <span className="line-clamp-1">Chủ đề: {activeTopic || "Tổng hợp"}</span>
          <span className="text-[10px] text-slate-500 font-mono">
            ({completedCardsCount}/{totalUniqueCards} thẻ)
          </span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 rotate-90" />
        </button>
        <span className="text-xs font-mono font-bold text-blue-600">
          {topics.length} chủ đề
        </span>
      </div>

      {/* 2. BỐ CỤC 2 CỘT CHUẨN */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4 pb-6 w-full flex-1 flex flex-col lg:flex-row gap-4 lg:gap-6 items-start">
        {/* CỘT TRÁI: DANH SÁCH CHỦ ĐỀ (~30-50 THẺ MỖI CHỦ ĐỀ) */}
        <aside className="hidden lg:flex w-80 shrink-0 bg-white rounded-2xl border border-[#E2E8F0] shadow-xs p-4 flex-col max-h-[calc(100vh-180px)] sticky top-40">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#475569]">
              DANH SÁCH CHỦ ĐỀ
            </span>
            <span
              className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
              title="Tổng số thẻ trong sổ"
            >
              {totalCardsCount > 0 ? `${totalCardsCount} thẻ` : `${topics.length} chủ đề`}
            </span>
          </div>

          <div className="overflow-y-auto space-y-1 pr-1 flex-1 pb-4 scrollbar-thin scrollbar-thumb-slate-200">
            {topics.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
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
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-slate-900 text-white font-medium"
                        : "text-slate-600 hover:bg-slate-100/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TopicIcon
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? "text-white" : "text-slate-400"
                        }`}
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-xs sm:text-[13px] line-clamp-1 ${
                            isSelected ? "text-white font-semibold" : "text-slate-900 font-medium"
                          }`}
                        >
                          {t.name}
                        </div>
                        <div
                          className={`text-[11px] font-mono mt-0.5 ${
                            isSelected ? "text-slate-300" : "text-slate-400"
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
        </aside>

        {/* CỘT PHẢI: VÙNG HỌC TẬP CHÍNH CỦA CHỦ ĐỀ */}
        <section aria-label="Nội dung ôn tập" className="min-w-0 flex-1 w-full flex flex-col items-center">
          {ratingError && (
            <div className="w-full max-w-2xl mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center justify-between animate-in fade-in">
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
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E2E8F0] shadow-xs p-12 text-center space-y-3">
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
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E2E8F0] shadow-xs p-6 sm:p-8 space-y-6 text-center animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 mx-auto flex items-center justify-center">
                <Sparkles className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
                  {activeTopic ? `Hoàn thành chủ đề "${activeTopic}"!` : "Hoàn thành phiên ôn tập!"}
                </h1>
                <p className="text-sm text-[#475569]">
                  Bạn vừa hoàn tất {sessionSummary.totalReviewed} lượt ôn luyện theo thuật toán ghi nhớ FSRS. Đợt ôn kế tiếp: <span className="font-semibold text-slate-800">{formatTimeDue(sessionSummary.earliestNextDue)}</span>.
                </p>
              </div>

              {/* Bảng phân bổ kết quả chấm điểm */}
              <div className="grid grid-cols-4 gap-2 pt-2">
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
                  <span>{activeTopic ? "Ôn lại chủ đề này" : "Ôn lại phiên này"}</span>
                </button>
              </div>
            </div>
          ) : queue.length === 0 ? (
            /* TRẠNG THÁI: Phiên không có thẻ đến hạn (Phân biệt 2 trường hợp: Đã có thẻ trong sổ vs Chưa nạp sổ nào) */
            <div className="w-full max-w-2xl bg-white rounded-3xl border border-[#E2E8F0] shadow-xs p-8 sm:p-10 text-center space-y-5">
              {totalCardsCount > 0 ? (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-[#0F172A]">
                      {activeTopic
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
                      . Bạn có thể bấm <strong className="text-[#0F172A]">Ôn lại trước hạn</strong> để củng cố tự do bất cứ lúc nào!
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

      {/* Sheet mở danh sách chủ đề trên thiết bị di động */}
      {isMobileTopicsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-sm lg:hidden animate-in fade-in"
        >
          <div className="w-full max-w-md bg-white rounded-t-2xl sm:rounded-2xl max-h-[80vh] flex flex-col p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0F172A]">
                DANH SÁCH CHỦ ĐỀ ({topics.length})
              </span>
              <button
                type="button"
                onClick={() => setIsMobileTopicsOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-1 flex-1 pr-1 scrollbar-thin scrollbar-thumb-slate-200">
              {topics.map((t) => {
                const isSelected = t.name === activeTopic;
                const isFinished =
                  t.learnedCount !== undefined &&
                  t.learnedCount >= t.totalCount &&
                  t.totalCount > 0;
                const TopicIcon = getTopicLucideIcon(t.name);
                return (
                  <button
                    key={`mobile-${t.name}`}
                    type="button"
                    onClick={() => handleSelectTopic(t.name)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors cursor-pointer text-left ${
                      isSelected
                        ? "bg-slate-900 text-white font-medium"
                        : "text-slate-600 hover:bg-slate-100/80"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <TopicIcon
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? "text-white" : "text-slate-400"
                        }`}
                      />
                      <div className="min-w-0">
                        <div
                          className={`text-xs line-clamp-1 ${
                            isSelected ? "text-white font-semibold" : "text-slate-900 font-medium"
                          }`}
                        >
                          {t.name}
                        </div>
                        <div
                          className={`text-[10px] font-mono mt-0.5 ${
                            isSelected ? "text-slate-300" : "text-slate-400"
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
              })}
            </div>
          </div>
        </div>
      )}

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

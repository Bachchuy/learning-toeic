import type { LearningRoadmapState } from "./roadmap";

export const DAILY_REVIEW_BUDGET = 15;

export type LearningTaskKind = "review" | "learn" | "practice" | "exam" | "browse";

export interface LearningTask {
  kind: LearningTaskKind;
  title: string;
  reason: string;
  detail: string;
  href: string;
  action: string;
}

export interface DailyLearningPlan {
  primary: LearningTask;
  alternatives: LearningTask[];
}

interface DailyLearningInput {
  roadmap: LearningRoadmapState;
  dueCards: number | null;
  reviewedToday: number | null;
  masteryAvailable: boolean;
  reviewScopeSuffix?: string;
  topicEvidence?: Readonly<Record<string, {total:number;correct:number}>>;
  /** null = failed inventory read; undefined = legacy caller without inventory. */
  availableQuestions?: Readonly<Record<string, number>> | null;
}

/** A recommendation, not a tracked daily assignment. No AI calls or estimated completion. */
export function buildDailyLearningPlan(input: DailyLearningInput): DailyLearningPlan {
  const { roadmap, dueCards, reviewedToday, masteryAvailable } = input;
  const step = roadmap.nextStep;
  const topic = encodeURIComponent(step.tagCode);
  const learn: LearningTask = {
    kind: "learn",
    title: step.fullNameVi,
    reason: "Học quy tắc và ví dụ trước khi chuyển sang bài luyện.",
    detail: `Lý thuyết · Bước ${step.order}/${roadmap.totalSteps}`,
    href: `/learn/${topic}`,
    action: "Học lý thuyết",
  };
  const evidence = input.topicEvidence?.[step.tagCode];
  const evidenceText = evidence && evidence.total > 0
    ? `${evidence.correct}/${evidence.total} lượt gần nhất đúng; ${evidence.total-evidence.correct} lượt sai.`
    : "";
  const available = input.availableQuestions === undefined ? undefined
    : input.availableQuestions === null ? null
      : input.availableQuestions[step.tagCode] ?? 0;
  const canPractice = available === undefined || (available !== null && available > 0);
  // The session picker supports 5/10/20; it reduces the actual count when fewer are available.
  const requested = available !== undefined && available !== null && available < 10 ? 5 : 10;
  const effective = available !== undefined && available !== null ? Math.min(requested,available) : requested;
  const practice: LearningTask = {
    kind: "practice",
    title: step.fullNameVi,
    reason: [evidenceText, step.totalAttempts < 5
      ? "Cần thêm lượt luyện để đánh giá độ vững của chủ điểm."
      : step.masteryLabel === "needs_review"
        ? "Củng cố chủ điểm còn yếu bằng bài luyện; có thể xem lại lý thuyết trước."
        : "Tiếp tục rèn phản xạ theo lộ trình ngữ pháp hiện tại."].filter(Boolean).join(" "),
    detail: `Part 5 · Tối đa ${effective} câu`,
    href: `/practice/new?topic=${topic}&count=${requested}`,
    action: `Luyện ${effective} câu`,
  };
  if (!canPractice && step.totalAttempts > 0) {
    learn.reason = [evidenceText, available === null
      ? "Chưa kiểm tra được kho câu hỏi. Xem lại lý thuyết trước."
      : "Hiện không còn câu Part 5 khả dụng cho chủ điểm này. Xem lại lý thuyết hoặc chọn hoạt động khác."].filter(Boolean).join(" ");
  }
  const exam: LearningTask = {
    kind: "exam",
    title: "Thi thử TOEIC",
    reason: "Vận dụng kiến thức trong bài thi mô phỏng để kiểm tra khả năng làm bài.",
    detail: "Phòng thi thử",
    href: "/exam",
    action: "Chọn đề thi",
  };
  const browse: LearningTask = {
    kind: "browse",
    title: "Khám phá lộ trình học",
    reason: "Chưa đủ dữ liệu để cá nhân hóa chính xác. Bạn vẫn có thể chọn chủ điểm.",
    detail: "16 chủ điểm ngữ pháp",
    href: "/learn",
    action: "Xem lộ trình",
  };

  const remaining = reviewedToday === null ? DAILY_REVIEW_BUDGET : Math.max(0, DAILY_REVIEW_BUDGET - reviewedToday);
  const reviewLimit = dueCards !== null && dueCards > 0
    ? Math.min(dueCards, remaining > 0 ? remaining : DAILY_REVIEW_BUDGET)
    : 0;
  const review: LearningTask | null = reviewLimit > 0 ? {
    kind: "review",
    title: `Ôn ${reviewLimit} thẻ từ vựng`,
    reason: remaining > 0
      ? "Các thẻ đã đến hạn theo FSRS; ôn trước để củng cố trí nhớ."
      : "Bạn đã có đủ lượt ôn ưu tiên hôm nay, nhưng vẫn có thể ôn thêm nếu muốn.",
    detail: `${dueCards} thẻ đến hạn · Tối đa ${reviewLimit} thẻ/phiên`,
    href: `/review?limit=${reviewLimit}${input.reviewScopeSuffix ?? ""}`,
    action: "Bắt đầu ôn tập",
  } : null;

  const goalCleared = roadmap.goalTotalSteps > 0 && roadmap.goalClearedCount === roadmap.goalTotalSteps;
  if (goalCleared) {
    exam.reason = "Các chủ điểm trong chặng mục tiêu đã qua ngưỡng lộ trình. Thi thử để kiểm tra khả năng vận dụng; đây không phải dự đoán điểm TOEIC.";
  }
  const grammar = !masteryAvailable ? browse : goalCleared || roadmap.isAllMastered ? exam : step.totalAttempts === 0 || !canPractice ? learn : practice;
  const primary = review && reviewedToday !== null && remaining > 0 ? review : grammar;
  const candidates = [review, grammar, masteryAvailable ? learn : browse, masteryAvailable && canPractice ? practice : null, exam];
  const alternatives: LearningTask[] = [];
  const seen = new Set([primary.href]);
  for (const task of candidates) {
    if (task && !seen.has(task.href)) {
      seen.add(task.href);
      alternatives.push(task);
    }
  }
  return { primary, alternatives };
}

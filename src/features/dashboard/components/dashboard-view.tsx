import Link from "next/link";
import { ArrowRight, BookOpen, Brain, CheckCircle2, ClipboardList, Clock, Layers, TrendingUp } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StreakFlame } from "@/components/ui/streak-flame";
import type { DashboardSummaryResult } from "@/features/stats/actions";
import { DAILY_REVIEW_BUDGET, type LearningTask } from "@/core/daily-learning";
import { reviewScopeSuffix } from "@/core/review-scope";
import { GrammarSketch } from "@/features/learn/components/grammar-sketch";

const TASK_ICONS = {
  review: Layers,
  learn: BookOpen,
  practice: ClipboardList,
  exam: Clock,
  browse: BookOpen,
};

function TaskRow({ task }: { task: LearningTask }) {
  const Icon = TASK_ICONS[task.kind];
  return (
    <li>
      <Link href={task.href} className="group flex min-h-14 items-center gap-3 rounded-lg px-2 py-3 hover:bg-bg-muted">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border-default bg-bg-learn text-text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-text-primary">{task.action}: {task.title}</span>
          <span className="mt-1 block text-xs leading-relaxed text-text-secondary">{task.detail}</span>
        </span>
        <ArrowRight className="size-4 shrink-0 text-text-secondary group-hover:text-primary" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function DashboardView({ summary }: { summary: DashboardSummaryResult }) {
  const { streakDays, hasStudiedToday, dueCardsCount, reviewedToday, reviewQueueAvailable,
    masteryAvailable, topAttentionTopics, totalQuestionsAnswered, averageMasteryScore,
    recentActivity, roadmap, dailyPlan } = summary;
  const primary = dailyPlan.primary;
  const PrimaryIcon = TASK_ICONS[primary.kind];
  const maxCount = Math.max(1, ...recentActivity.map(day => day.count));

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-8 pt-2 sm:space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Hôm nay học gì?</h1>
          <p className="mt-2 text-sm leading-relaxed text-text-secondary">Tiếp tục học theo mục tiêu của bạn.</p>
        </div>
        <div className="flex items-center gap-2 rounded-lg px-1 py-1">
          {summary.streakAvailable && <StreakFlame streak={streakDays} size="md" isLitToday={hasStudiedToday} animate={false} />}
          <div>
            <p className="text-xs font-medium text-text-secondary">Chuỗi ngày học</p>
            <p className="font-mono text-lg font-bold tabular-nums text-text-primary">{summary.streakAvailable ? `${streakDays >= 365 ? "≥" : ""}${streakDays} ngày` : "Chưa rõ"}</p>
            {!summary.streakAvailable ? <p role="status" className="mt-1 text-xs text-text-secondary">Chưa tải được chuỗi ngày học.</p> : hasStudiedToday ? (
              <div className="mt-1 text-xs font-semibold text-[#047857]">
                <span className="block">Đã giữ lửa</span>
                <span className="block font-normal">Hôm nay bạn đã duy trì nhịp học</span>
              </div>
            ) : (
              <p className="mt-1 text-xs text-text-secondary">{streakDays > 0 ? "Ôn hoặc luyện để nối tiếp chuỗi." : "Bắt đầu bằng một hoạt động học."}</p>
            )}
          </div>
        </div>
      </header>

      <section aria-label="Đề xuất học tập" className="space-y-3">
        <Card variant="question" className="grid min-w-0 gap-5 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0 space-y-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-primary">
              <PrimaryIcon className="size-5 shrink-0" aria-hidden="true" />
              Đề xuất cho bạn
            </div>
            <h2 className="break-words text-2xl font-bold tracking-tight text-text-primary sm:text-[28px]">{primary.title}</h2>
            <p className="text-sm font-medium text-text-secondary">{primary.detail}</p>
            <p className="max-w-prose text-sm leading-relaxed text-text-secondary">{primary.reason}</p>
            {primary.kind === "review" && reviewedToday !== null && (
              <p className="text-xs text-text-secondary">Đã ghi nhận {reviewedToday}/{DAILY_REVIEW_BUDGET} lượt ôn ưu tiên hôm nay.</p>
            )}
          </div>
          <div>
            <Link href={primary.href} data-testid="daily-primary-action" className={buttonVariants({ variant: "primary", size: "cta", className: "w-full justify-between sm:w-auto" })}>
              <span>{primary.action}</span><ArrowRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
            <p className="mt-3 text-xs text-text-secondary">Bạn luôn có thể chọn một hoạt động khác.</p>
          </div>
          </div>
          {(primary.kind === "learn" || primary.kind === "practice") && <div className="hidden w-72 max-w-full lg:block"><GrammarSketch tagCode={roadmap.nextStep.tagCode} compact /></div>}
        </Card>

        <details className="rounded-lg border border-border-default bg-bg-surface px-4">
          <summary className="min-h-12 cursor-pointer py-3 text-sm font-semibold text-text-primary">Chọn hoạt động khác</summary>
          <ul className="mt-2 divide-y divide-border-default">
            {dailyPlan.alternatives.map(task => <TaskRow key={task.href} task={task} />)}
            {(!reviewQueueAvailable || dueCardsCount === 0) && (
              <TaskRow task={{ kind: "review", title: "Sổ từ vựng", action: "Mở", detail: reviewQueueAvailable ? "Lưu từ mới hoặc chọn bộ thẻ" : "Kiểm tra lịch ôn và bộ thẻ", reason: "", href: "/vocab" }} />
            )}
          </ul>
          <Link href="/listening" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-2">Luyện nghe <ArrowRight className="ml-1 size-4" aria-hidden="true"/></Link>
        </details>
        {!masteryAvailable && <p role="status" className="text-sm text-[var(--status-warning-text)]">Chưa tải được dữ liệu ngữ pháp. Đề xuất cá nhân hóa tạm thời bị hạn chế.</p>}
      </section>

      <section aria-labelledby="dashboard-progress-title" className="space-y-3">
        <h2 id="dashboard-progress-title" className="text-lg font-bold text-text-primary">Tiến độ của bạn</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card className="min-w-0 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-text-primary text-base font-semibold">Lộ trình ngữ pháp</h3>
              <p className="mt-1 text-xs text-text-secondary">Mục tiêu TOEIC {roadmap.targetScore} · 4 chặng</p>
            </div>
            <Link href="/learn" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline underline-offset-2">Chi tiết</Link>
          </div>
          {masteryAvailable ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold tabular-nums text-text-primary">{roadmap.clearedCount}/{roadmap.totalSteps}</span>
                <span className="text-sm text-text-secondary">chủ điểm qua ngưỡng</span>
              </div>
              <div role="progressbar" aria-label="Tiến độ lộ trình học ngữ pháp" aria-valuemin={0} aria-valuemax={100} aria-valuenow={roadmap.overallProgressPct} className="h-2 overflow-hidden rounded-full bg-bg-muted">
                <div className="h-full bg-primary" style={{width: `${roadmap.overallProgressPct}%`}} />
              </div>
              <p className="text-xs text-text-secondary">Chặng mục tiêu: {roadmap.goalClearedCount}/{roadmap.goalTotalSteps} chủ điểm qua ngưỡng (không quy đổi trực tiếp thành điểm TOEIC).</p>
              <p className="text-sm leading-relaxed text-text-secondary">{roadmap.isAllMastered ? "Đã đạt mức thành thạo trong lộ trình ngữ pháp." : `Chặng ${roadmap.activeStage.stage.stageNumber} · ${roadmap.nextStep.fullNameVi}`}</p>
            </>
          ) : <p className="text-sm text-text-secondary">Tiến độ chưa xác định.</p>}
        </Card>

        <Card className="min-w-0 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-text-primary text-base font-semibold">Ôn tập từ vựng</h3>
              <p className="mt-1 text-xs text-text-secondary">Lịch ôn FSRS · {summary.includeItVocab ? "gồm sổ IT" : "không gồm sổ IT"}</p>
            </div>
            <Link href="/vocab" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline underline-offset-2">Sổ từ</Link>
          </div>
          {reviewQueueAvailable ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold tabular-nums text-text-primary">{dueCardsCount}</span>
                <span className="text-sm text-text-secondary">thẻ đến hạn hiện tại</span>
              </div>
              {typeof summary.newReviewCardsCount==="number"&&summary.newReviewCardsCount>0&&<div className="space-y-1"><p className="text-sm text-text-secondary">{summary.newReviewCardsCount} thẻ mới chưa có lịch</p><Link href="/vocab/guided" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Học từ mới có hướng dẫn</Link><Link href={`/review?newOnly=true&limit=10${reviewScopeSuffix(summary.includeItVocab)}`} className="block min-h-11 text-sm font-medium text-primary underline">Khởi tạo lịch cho tối đa 10 thẻ mới</Link></div>}
              {reviewedToday !== null && <p className="text-sm text-text-secondary">{reviewedToday} lượt ôn đã ghi nhận hôm nay</p>}
              {dueCardsCount > 0 && primary.kind === "review" ? (
                <p className="text-sm text-text-secondary">Đề xuất ôn tập ở đầu trang.</p>
              ) : dueCardsCount > 0 ? (
                <Link href={`/review?limit=15${reviewScopeSuffix(summary.includeItVocab)}`} className={buttonVariants({variant:"secondary", size:"default", className:"w-full"})}><Brain className="size-4" aria-hidden="true"/> Ôn tập (tối đa 15 thẻ)</Link>
              ) : (summary.totalReviewCardsCount ?? 0) > 0 ? (
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm font-medium text-[#047857]"><CheckCircle2 className="size-4 shrink-0" aria-hidden="true"/> Không có thẻ đến hạn lúc này</p>
                  <Link href={`/review?studyAll=true&limit=15${reviewScopeSuffix(summary.includeItVocab)}`} className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-2">Ôn tự do</Link>
                </div>
              ) : <p className="text-sm text-text-secondary">Lưu từ hoặc thêm bộ thẻ để bắt đầu ôn tập.</p>}
            </>
          ) : <p role="status" className="text-sm text-text-secondary">Chưa tải được lịch ôn. Hãy thử mở Sổ từ.</p>}
        </Card>
        </div>
        {masteryAvailable && <p className="text-sm text-text-secondary">Đã hoàn thành: {totalQuestionsAnswered} câu có chủ điểm</p>}
      </section>

      <details className="rounded-lg border border-border-default bg-bg-surface px-4">
        <summary className="min-h-12 cursor-pointer py-3 text-sm font-semibold text-text-primary">Xem phân tích học tập</summary>
      <section aria-label="Thống kê và chủ điểm" className="grid grid-cols-1 items-start gap-3 pb-4 xl:grid-cols-2">
        <Card className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-text-primary"><TrendingUp className="size-4 shrink-0 text-primary" aria-hidden="true"/> {totalQuestionsAnswered === 0 ? "Gợi ý luyện thêm" : "Chủ điểm cần chú ý"}</h2>
            <Link href="/stats" className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline underline-offset-2">Thống kê</Link>
          </div>
          {!masteryAvailable ? <p className="mt-3 text-sm text-text-secondary">Chưa có dữ liệu đáng tin cậy để xếp hạng.</p> : (
            <ul className="divide-y divide-border-default">
              {topAttentionTopics.map(topic => (
                <li key={topic.tagId} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary">{topic.nameVi}</p>
                    <p className="mt-1 text-xs text-text-secondary">{topic.windowTotal < 5 ? `${topic.windowTotal}/5 lượt · Chưa đủ dữ liệu` : `${topic.windowCorrect}/${topic.windowTotal} lượt gần nhất đúng · ARM ${topic.masteryPercentage}%`}</p>
                  </div>
                  {summary.practiceAvailability !== null && (summary.practiceAvailability[topic.tagCode] ?? 0) > 0 ? (
                    <Link href={`/practice/new?topic=${encodeURIComponent(topic.tagCode)}`} aria-label={`Luyện ${topic.nameVi}`} className={buttonVariants({variant:"secondary",size:"default",className:"shrink-0"})}>Luyện</Link>
                  ) : (
                    <Link href={`/learn/${encodeURIComponent(topic.tagCode)}`} aria-label={`Học ${topic.nameVi}`} className={buttonVariants({variant:"secondary",size:"default",className:"shrink-0"})}>Học</Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="min-w-0 space-y-4">
          <h2 className="text-base font-bold text-text-primary">Nhịp luyện tập · 14 ngày</h2>
          {!summary.activityAvailable && <p role="status" className="text-sm text-text-secondary">Chưa tải được hoạt động 14 ngày.</p>}
          {summary.activityAvailable && <div role="group" className="grid grid-cols-7 gap-2" aria-label="Số câu luyện mỗi ngày trong 14 ngày">
            {recentActivity.map(day => (
              <div role="group" key={day.date} className={`flex min-w-0 flex-col items-center justify-end gap-1 rounded-md border p-1.5 ${day.isToday ? "border-primary bg-primary-subtle" : "border-border-default bg-bg-page"}`} aria-label={`${day.fullDateFormatted}: ${day.count} câu`}>
                <div aria-hidden="true" className="flex h-7 w-full items-end justify-center">
                  <div className="w-2 rounded-t-sm bg-primary" style={{height: `${day.count === 0 ? 0 : Math.max(12, day.count/maxCount*100)}%`}}/>
                </div>
                <span className="max-w-full truncate font-mono text-xs font-semibold tabular-nums text-text-primary" title={String(day.count)}>{day.count}</span>
                <span className="text-[11px] text-text-secondary">{day.isToday ? "Nay" : day.dayLabel}</span>
              </div>
            ))}
          </div>}
          <p className="text-xs text-text-secondary">Biểu đồ chỉ đếm lượt trả lời, không cộng lượt ôn thẻ.</p>
          {masteryAvailable && <div className="flex flex-wrap justify-between gap-2 border-t border-border-default pt-3 text-xs text-text-secondary">

            {averageMasteryScore > 0 && <span>ARM trung bình: {averageMasteryScore}%</span>}
          </div>}
          <Link href="/exam#history" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-2">Lịch sử thi thử <ArrowRight className="ml-1 size-4" aria-hidden="true"/></Link>
        </Card>
      </section>
      </details>
    </div>
  );
}

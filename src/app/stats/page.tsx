import type { Metadata } from "next";
import {
  getSkillMasteryStatsAction,
  getDailyActivityStatsAction,
  getUserStreakSummaryAction,
  getExamAnalyticsAction,
  getReviewAnalyticsAction,
} from "@/features/stats/actions";
import { StatsView } from "@/features/stats/components/stats-view";

export const metadata: Metadata = {
  title: "Thống kê & Độ vững Kỹ năng",
  description:
    "Chẩn đoán điểm yếu ngữ pháp TOEIC Part 5 theo thuật toán Adaptive Rolling Mastery (z=1.0).",
};

export default async function StatsPage() {
  const [stats, dailyActivity, streak, examAnalytics, reviewAnalytics] = await Promise.all([
    getSkillMasteryStatsAction(),
    getDailyActivityStatsAction(),
    getUserStreakSummaryAction(),
    getExamAnalyticsAction(),
    getReviewAnalyticsAction(),
  ]);

  return (
    <StatsView
      stats={stats}
      dailyActivity={dailyActivity}
      streak={streak}
      examAnalytics={examAnalytics}
      reviewAnalytics={reviewAnalytics}
    />
  );
}

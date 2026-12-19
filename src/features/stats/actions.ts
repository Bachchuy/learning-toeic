"use server";

import { getOptionalUser } from "@/shared/auth";
import { cookies } from "next/headers";
import { IT_REVIEW_COOKIE, IT_NOTEBOOK_NAME, includesItVocab, excludeNotebookFilter, reviewScopeSuffix } from "@/core/review-scope";
import { formatGrammarTagName } from "@/core/grammarTags";
import { calculateLearningStreak, type LearningStreak } from "@/core/streak";
import { buildDailyLearningPlan, type DailyLearningPlan } from "@/core/daily-learning";
import { getPracticeTopicsAction } from "@/features/practice/actions";
import { buildActivityDays, calendarWindow, classifyExamScores, parseExamParts, type ActivityDay, type ActivityAttempt, type ActivityReview, type ExamAnalyticsItem } from "@/core/learning-analytics";
import {
  calculateAdaptiveMastery,
  type MasteryLabel,
  type MasteryBadgeInfo,
} from "@/core/wilson";
import {
  buildLearningRoadmap,
  type LearningRoadmapState,
} from "@/core/roadmap";

export interface TopicMasteryItem {
  tagId: number;
  tagCode: string;
  nameVi: string;
  totalAttempts: number;
  correctAttempts: number;
  windowTotal: number;
  windowCorrect: number;
  masteryPercentage: number;
  masteryLabel: MasteryLabel;
  badgeInfo: MasteryBadgeInfo;
}

export interface SkillMasteryStatsResult {
  group1Sufficient: TopicMasteryItem[]; // Nhóm 1: Đủ dữ liệu (>= 5 câu), sắp xếp tăng dần theo độ vững
  group2Insufficient: TopicMasteryItem[]; // Nhóm 2: Chưa đủ dữ liệu (< 5 câu)
  weakestTopic: TopicMasteryItem | null;
  totalAttempts: number;
  totalCorrect: number;
  overallAccuracy: number;
  error?: string;
}

export type DailyActivityItem = ActivityDay;
export interface DailyActivityResult {
  days: ActivityDay[];
  error?: string;
}
export interface StreakSummaryResult extends LearningStreak {
  error?: string;
}
export interface ReviewAnalyticsResult {
  total: number | null;
  dueNow: number | null;
  nextSevenDays: number | null;
  error?: string;
}
export interface ExamAnalyticsResult {
  exams: ExamAnalyticsItem[];
  error?: string;
}

export interface DashboardSummaryResult {
  streakDays: number;
  hasStudiedToday: boolean;
  dailyPlan: DailyLearningPlan;
  includeItVocab: boolean;
  reviewedToday: number | null;
  reviewQueueAvailable: boolean;
  masteryAvailable: boolean;
  practiceAvailability: Record<string, number> | null;
  dueCardsCount: number;
  totalReviewCardsCount?: number;
  newReviewCardsCount?:number|null;
  recommendedTopic: TopicMasteryItem | null;
  topAttentionTopics: TopicMasteryItem[];
  totalQuestionsAnswered: number;
  averageMasteryScore: number;
  recentActivity: DailyActivityItem[];
  activityAvailable: boolean;
  streakAvailable: boolean;
  roadmap: LearningRoadmapState;
}

/**
 * Server Action: Lấy dữ liệu độ vững 16 chủ điểm ngữ pháp theo Adaptive Rolling Mastery (D-25, z=1.0)
 * Tách rõ Nhóm 1 (Đủ dữ liệu >= 5 câu) và Nhóm 2 (Chưa đủ dữ liệu < 5 câu) theo docs/05-design/screens.md §5.6 M8
 */
export async function getSkillMasteryStatsAction(): Promise<SkillMasteryStatsResult> {
  const { user, supabase } = await getOptionalUser();

  const { data: allTags, error: tagsError } = await supabase
    .from("grammar_tags").select("id, tag_code, name_vi").order("id");
  const unavailable = (error: string): SkillMasteryStatsResult => ({
    group1Sufficient: [], group2Insufficient: [], weakestTopic: null,
    totalAttempts: 0, totalCorrect: 0, overallAccuracy: 0, error,
  });
  if (tagsError || !allTags?.length) return unavailable("Không thể tải danh sách chủ điểm ngữ pháp.");

  // D-25 uses a separate recent window for each tag, never a globally capped sample.
  // Exact counts preserve lifetime statistics; at most 20 attempt rows per tag are transferred.
  const group1: TopicMasteryItem[] = [];
  const group2: TopicMasteryItem[] = [];
  let totalAttempts = 0;
  let totalCorrect = 0;
  const concurrency = 4;
  for (let offset = 0; offset < allTags.length; offset += concurrency) {
    const batch = await Promise.all(allTags.slice(offset, offset + concurrency).map(async tag => {
      const [recent, correct] = user ? await Promise.all([
        supabase.from("attempts").select("is_correct", { count: "exact" })
          .eq("user_id", user.id).eq("tag_id", tag.id)
          .order("answered_at", { ascending: false }).order("id", { ascending: false }).limit(20),
        supabase.from("attempts").select("id", { count: "exact", head: true })
          .eq("user_id", user.id).eq("tag_id", tag.id).eq("is_correct", true),
      ]) : [{ data: [], count: 0, error: null }, { count: 0, error: null }];
      if (recent.error || correct.error || !recent.data || recent.count === null || correct.count === null || correct.count > recent.count) return null;
      const adaptive = calculateAdaptiveMastery([...recent.data].reverse(), 20);
      return {
        tagId: tag.id,
        tagCode: tag.tag_code,
        nameVi: formatGrammarTagName(tag.tag_code, tag.name_vi),
        totalAttempts: recent.count,
        correctAttempts: correct.count,
        windowTotal: adaptive.windowTotal,
        windowCorrect: adaptive.windowCorrect,
        masteryPercentage: adaptive.score,
        masteryLabel: adaptive.label,
        badgeInfo: adaptive.badgeInfo,
      } satisfies TopicMasteryItem;
    }));
    if (batch.some(item => item === null)) return unavailable("Không thể tải đầy đủ lịch sử luyện tập.");
    for (const item of batch) {
      if (!item) continue;
      totalAttempts += item.totalAttempts;
      totalCorrect += item.correctAttempts;
      (item.windowTotal >= 5 ? group1 : group2).push(item);
    }
  }

  // Nhóm 1: Sắp xếp tăng dần theo độ vững (Yếu nhất đứng đầu để học viên tập trung)
  group1.sort((a, b) => a.masteryPercentage - b.masteryPercentage);

  // Nhóm 2: Sắp xếp giảm dần theo số câu đã làm (gần đủ 5 câu nhất đứng đầu)
  group2.sort((a, b) => b.totalAttempts - a.totalAttempts);

  // Xác định chủ điểm yếu nhất cần ưu tiên luyện tập
  let weakestTopic: TopicMasteryItem | null = null;
  if (group1.some(t => t.masteryLabel !== "mastered")) {
    weakestTopic = group1.find(t => t.masteryLabel !== "mastered") ?? null;
  } else if (group2.length > 0) {
    // Nếu chưa có chủ điểm nào đủ 5 câu, chọn chủ điểm nền tảng ("Từ loại")
    weakestTopic = group2.find((t) => t.tagCode === "word_form") || group2[0];
  }

  const overallAccuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  return {
    group1Sufficient: group1,
    group2Insufficient: group2,
    weakestTopic,
    totalAttempts,
    totalCorrect,
    overallAccuracy,
  };
}

/**
 * Server Action: Lấy dữ liệu hoạt động làm bài trong 14 ngày gần nhất
 * Dành cho biểu đồ SVG thuần túy theo tiêu chuẩn docs/05-design/screens.md §5.6 M8
 */
async function readPages<T>(fetchPage:(from:number,to:number)=>PromiseLike<{data:T[]|null;error:unknown}>):Promise<T[]|null> {
  const rows:T[]=[];
  const size=1000;
  for(let from=0;;from+=size){
    const page=await fetchPage(from,from+size-1);
    if(page.error||!page.data)return null;
    rows.push(...page.data);
    if(page.data.length<size)return rows;
  }
}

export async function getDailyActivityStatsAction(): Promise<DailyActivityResult> {
  const {user,supabase}=await getOptionalUser();
  const now=new Date();
  const {start,end}=calendarWindow(now,14);
  if(!user)return {days:buildActivityDays([],[],now)};
  const [attempts,reviews]=await Promise.all([
    readPages<ActivityAttempt>((from,to)=>supabase.from("attempts")
      .select("answered_at,is_correct").eq("user_id",user.id).gte("answered_at",start).lte("answered_at",end)
      .order("answered_at").order("id").range(from,to)),
    readPages<ActivityReview>((from,to)=>supabase.from("card_reviews")
      .select("reviewed_at").eq("user_id",user.id).gte("reviewed_at",start).lte("reviewed_at",end)
      .order("reviewed_at").order("id").range(from,to)),
  ]);
  if(!attempts||!reviews)return {days:[],error:"Không thể tải đầy đủ hoạt động 14 ngày."};
  return {days:buildActivityDays(attempts,reviews,now)};
}

/** Complete rows within the existing one-year observation window, not a global row cap. */
export async function getUserStreakSummaryAction():Promise<StreakSummaryResult>{
  const {user,supabase}=await getOptionalUser();
  if(!user)return {streakDays:0,hasStudiedToday:false};
  const now=new Date();
  const {start,end}=calendarWindow(now,366);
  const [attempts,reviews]=await Promise.all([
    readPages<{answered_at:string}>((from,to)=>supabase.from("attempts")
      .select("answered_at").eq("user_id",user.id).gte("answered_at",start).lte("answered_at",end)
      .order("answered_at").order("id").range(from,to)),
    readPages<ActivityReview>((from,to)=>supabase.from("card_reviews")
      .select("reviewed_at").eq("user_id",user.id).gte("reviewed_at",start).lte("reviewed_at",end)
      .order("reviewed_at").order("id").range(from,to)),
  ]);
  if(!attempts||!reviews)return {streakDays:0,hasStudiedToday:false,error:"Không thể xác định chuỗi ngày học."};
  const streak=calculateLearningStreak(attempts.map(a=>a.answered_at),reviews.map(r=>r.reviewed_at),now);
  return {...streak,streakDays:Math.min(365,streak.streakDays)};
}

/** Current queue snapshot across all notebooks; does not predict rescheduling after review. */
export async function getReviewAnalyticsAction():Promise<ReviewAnalyticsResult>{
  const {user,supabase}=await getOptionalUser();
  if(!user)return {total:0,dueNow:0,nextSevenDays:0};
  const now=new Date();
  const cutoff=new Date(now.getTime()+7*86400000).toISOString();
  const base=()=>supabase.from("review_cards").select("id",{count:"exact",head:true}).eq("user_id",user.id);
  const [total,due,upcoming]=await Promise.all([
    base(),base().neq("state",0).lte("due",now.toISOString()),base().neq("state",0).gt("due",now.toISOString()).lte("due",cutoff),
  ]);
  if(total.error||due.error||upcoming.error||total.count===null||due.count===null||upcoming.count===null)
    return {total:null,dueNow:null,nextSevenDays:null,error:"Không thể tải đầy đủ lịch ôn."};
  return {total:total.count,dueNow:due.count,nextSevenDays:upcoming.count};
}

/** Only completed, owned exam summaries. No answer keys or per-question content. */
export async function getExamAnalyticsAction():Promise<ExamAnalyticsResult>{
  const {user,supabase}=await getOptionalUser();
  if(!user)return {exams:[]};
  const {data,error}=await supabase.from("exam_attempts")
    .select("id,submitted_at,created_at,score_reading,score_listening,mode:detailed_results->>mode,parts:detailed_results->parts,exam_sets(title)")
    .eq("user_id",user.id).eq("status","completed")
    .order("submitted_at",{ascending:false,nullsFirst:false}).order("id",{ascending:false}).limit(20);
  if(error||!data)return {exams:[],error:"Không thể tải lịch sử thi thử."};
  return {exams:data.map(row=>{
    const linked=Array.isArray(row.exam_sets)?row.exam_sets[0]:row.exam_sets;
    const scores=classifyExamScores(row.score_reading,row.score_listening,row.mode);
    return {id:row.id,date:row.submitted_at||row.created_at,title:linked?.title||"Đề thi thử TOEIC",...scores,parts:parseExamParts(row.parts)};
  })};
}

export async function getUserStreakAction(): Promise<number> {
  return (await getUserStreakSummaryAction()).streakDays;
}

async function fetchUserTargetScore(): Promise<number> {
  const { user, supabase } = await getOptionalUser();
  if (!user) return 650;

  const { data } = await supabase
    .from("profiles")
    .select("target_score")
    .eq("id", user.id)
    .maybeSingle();

  return typeof data?.target_score === "number" ? data.target_score : 650;
}

/**
 * Server Action: Tính trạng thái Lộ trình 4 chặng cá nhân hóa theo năng lực ARM
 */
export async function getLearningRoadmapAction(): Promise<LearningRoadmapState> {
  const [masteryStats, targetScore] = await Promise.all([
    getSkillMasteryStatsAction(),
    fetchUserTargetScore(),
  ]);

  const allTopics = [
    ...masteryStats.group1Sufficient,
    ...masteryStats.group2Insufficient,
  ];
  return buildLearningRoadmap(allTopics, targetScore);
}

/**
 * Server Action: Lấy tổng hợp thông số Dashboard cho trang chủ M2
 */
export async function getDashboardSummaryAction(): Promise<DashboardSummaryResult> {
  const { user, supabase } = await getOptionalUser();
  const now = new Date();
  const nowIso = now.toISOString();
  const vietnamToday = now.toLocaleDateString("en-CA", { timeZone: "Asia/Ho_Chi_Minh" });
  const todayStart = new Date(`${vietnamToday}T00:00:00+07:00`).toISOString();

  const includeItVocab = includesItVocab((await cookies()).get(IT_REVIEW_COOKIE)?.value);
  const itNotebook = !includeItVocab && user
    ? await supabase.from("notebooks").select("id").eq("user_id", user.id).eq("name", IT_NOTEBOOK_NAME).maybeSingle()
    : { data: null, error: null };
  const scopedCardCount = () => {
    let query = supabase.from("review_cards")
      .select("id, vocab_entries!inner(notebook_id)", { count: "exact", head: true })
      .eq("user_id", user?.id ?? "");
    if (itNotebook.data?.id) query = query.or(excludeNotebookFilter(itNotebook.data.id), { referencedTable: "vocab_entries" });
    return query;
  };

  // Tối ưu hóa: Chạy song song các tác vụ độc lập
  const [
    masteryStats,
    activity,
    dueCardsRes,
    totalReviewCardsRes,
    newReviewCardsRes,
    reviewedTodayRes,
    streak,
    targetScore,
    practiceInventory,
  ] = await Promise.all([
    getSkillMasteryStatsAction(),
    getDailyActivityStatsAction(),
    user
      ? scopedCardCount().neq("state",0).lte("due", nowIso)
      : Promise.resolve({ count: 0, error: null }),
    user
      ? scopedCardCount()
      : Promise.resolve({ count: 0, error: null }),
    user ? scopedCardCount().eq("state",0) : Promise.resolve({count:0,error:null}),
    user
      ? supabase
          .from("card_reviews")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .gte("reviewed_at", todayStart)
          .lte("reviewed_at", nowIso)
      : Promise.resolve({ count: 0, error: null }),
    getUserStreakSummaryAction(),
    fetchUserTargetScore(),
    getPracticeTopicsAction(),
  ]);

  const dueCardsCount = dueCardsRes.count || 0;
  const totalReviewCardsCount = totalReviewCardsRes.count || 0;

  // Top 3 chủ điểm cần chú ý (PD-08: mobile chỉ hiện Top 3)
  const topAttentionTopics: TopicMasteryItem[] = [];
  if (masteryStats.group1Sufficient.length > 0) {
    topAttentionTopics.push(...masteryStats.group1Sufficient.filter(t => t.masteryLabel !== "mastered").slice(0, 3));
  }
  // Nếu chưa đủ 3 từ nhóm 1, lấy thêm từ nhóm 2
  if (topAttentionTopics.length < 3) {
    const needed = 3 - topAttentionTopics.length;
    topAttentionTopics.push(...masteryStats.group2Insufficient.slice(0, needed));
  }

  // Điểm độ vững trung bình của các chủ điểm đã có dữ liệu
  let averageMasteryScore = 0;
  if (masteryStats.group1Sufficient.length > 0) {
    const sum = masteryStats.group1Sufficient.reduce(
      (acc, cur) => acc + cur.masteryPercentage,
      0
    );
    averageMasteryScore = Math.round(
      sum / masteryStats.group1Sufficient.length
    );
  }

  const roadmap = buildLearningRoadmap(
    [...masteryStats.group1Sufficient, ...masteryStats.group2Insufficient],
    targetScore
  );

  const reviewedToday = reviewedTodayRes.error ? null : reviewedTodayRes.count;
  const reviewQueueAvailable = !itNotebook.error && !dueCardsRes.error && !totalReviewCardsRes.error && dueCardsRes.count !== null;
  const masteryAvailable = !masteryStats.error;
  const practiceAvailability = practiceInventory.error ? null : Object.fromEntries(practiceInventory.topics.map(t => [t.tag_code, t.available_count]));
  const dailyPlan = buildDailyLearningPlan({
    roadmap,
    dueCards: reviewQueueAvailable ? dueCardsCount : null,
    reviewedToday,
    masteryAvailable,
    reviewScopeSuffix: reviewScopeSuffix(includeItVocab),
    topicEvidence: Object.fromEntries([...masteryStats.group1Sufficient, ...masteryStats.group2Insufficient].map(t => [t.tagCode, { total: t.windowTotal, correct: t.windowCorrect }])),
    availableQuestions: practiceAvailability,
  });

  return {
    streakDays: streak.streakDays,
    hasStudiedToday: streak.hasStudiedToday,
    includeItVocab,
    dailyPlan,
    reviewedToday,
    reviewQueueAvailable,
    masteryAvailable,
    practiceAvailability,
    dueCardsCount,
    totalReviewCardsCount,
    newReviewCardsCount:itNotebook.error||newReviewCardsRes.error?null:newReviewCardsRes.count,
    recommendedTopic: masteryStats.weakestTopic,
    topAttentionTopics,
    totalQuestionsAnswered: masteryStats.totalAttempts,
    averageMasteryScore,
    recentActivity: activity.days,
    activityAvailable: !activity.error,
    streakAvailable: !streak.error,
    roadmap,
  };
}

"use server";

import { getOptionalUser } from "@/shared/auth";
import {isScheduledDue,isNewReviewCard,reviewWorkload,type ReviewWorkload} from "@/core/review-workload";
import { isRatingAllowed, type RecallEvidence } from "@/core/review-evidence";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  previewFSRSRatings,
  FSRS_SHORT_LABELS,
  calculateFSRSReview,
  type DBCardRow,
} from "@/core/fsrs";
import { trackEventAction } from "@/features/practice/actions";
import { learningMetadata } from "@/core/vocab-content-quality";
import type { VocabMetadata } from "@/features/vocab/types";
import type { ReviewCardItem, ReviewFilterOptions, ReviewTopicInfo } from "./types";
import { IT_NOTEBOOK_NAME, excludeNotebookFilter, normalizeReviewTopic } from "@/core/review-scope";

/**
 * Server Action: Lấy danh sách thẻ từ vựng đến hạn ôn tập (FSRS Spaced Repetition)
 * BẤT BIẾN §4.6b, D-03, D-22, D-24:
 * - Hỗ trợ chia nhỏ theo Sổ từ vựng (notebookId) và Chủ điểm chuyên đề (topic)
 * - Giới hạn kích cỡ phiên (limit: 10, 15, 20, 30...) tránh quá tải nhận thức
 * - Lấy các thẻ có due <= now() của user hiện tại (hoặc học củng cố cramMode)
 * - Tính toán thời gian xem trước (preview) cho 4 nút Lại / Khó / Tốt / Dễ bằng thư viện FSRS
 */
export async function getReviewCardsAction(
  optionsOrNotebookId?: string | ReviewFilterOptions
): Promise<{
  cards: ReviewCardItem[];
  nextDueFormatted?: string;
  totalCardsCount: number;
  notebookName?: string;
  topicName?: string;
  error?: string;
}> {
  const { user, supabase } = await getOptionalUser();

  if (!user) {
    return {
      cards: [],
      totalCardsCount: 0,
      error: "Vui lòng đăng nhập để ôn tập từ vựng.",
    };
  }

  const options: ReviewFilterOptions =
    typeof optionsOrNotebookId === "string"
      ? { notebookId: optionsOrNotebookId }
      : optionsOrNotebookId || {};

  const { notebookId, topic, limit = 20, studyAll = false, excludeDeck } = options;
  const newOnly=!studyAll&&options.newOnly===true;
  const safeLimit = Number.isFinite(limit)
    ? Math.min(newOnly?20:100, Math.max(1, Math.trunc(limit)))
    : 20;

  const now = new Date();

  let notebookName: string | undefined;

  if (notebookId) {
    const { data: nb } = await supabase
      .from("notebooks")
      .select("name")
      .eq("id", notebookId)
      .eq("user_id", user.id)
      .single();

    notebookName = nb?.name;
  }

  let excludedNotebookId: string | undefined;
  if (excludeDeck === "it-vocab") {
    const { data: itNb, error: itError } = await supabase
      .from("notebooks")
      .select("id")
      .eq("user_id", user.id)
      .eq("name", IT_NOTEBOOK_NAME)
      .maybeSingle();
    if (itError) return { cards: [], totalCardsCount: 0, error: "Không thể xác định phạm vi ôn tập." };
    excludedNotebookId = itNb?.id;
  }

  // 1. Đếm tổng số thẻ mà người dùng đang có theo bộ lọc sổ / chủ đề
  let countQuery = supabase
    .from("review_cards")
    .select("id, vocab_entries!inner(notebook_id, metadata)", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (notebookId) {
    countQuery = countQuery.eq("vocab_entries.notebook_id", notebookId);
  }
  if (topic) {
    countQuery = countQuery.eq("vocab_entries.review_topic", normalizeReviewTopic(topic));
  }
  if (excludedNotebookId) {
    countQuery = countQuery.or(excludeNotebookFilter(excludedNotebookId), { referencedTable: "vocab_entries" });
  }

  const { count: totalCardsCount, error: countError } = await countQuery;
  if (countError) return { cards: [], totalCardsCount: 0, error: "Không thể tải phạm vi ôn tập." };

  // 2. Lấy danh sách thẻ ôn tập
  let cardsQuery = supabase
    .from("review_cards")
    .select(`
      id,
      vocab_entry_id,
      user_id,
      state,
      stability,
      difficulty,
      due,
      last_review,
      reps,
      lapses,
      learning_steps,
      vocab_entries!inner (
        id,
        word,
        lemma,
        meaning,
        context_sentence,
        context_translation,
        part_of_speech,
        phonetic,
        metadata,
        notebook_id
      )
    `)
    .eq("user_id", user.id);

  if (notebookId) {
    cardsQuery = cardsQuery.eq("vocab_entries.notebook_id", notebookId);
  }
  if (topic) {
    cardsQuery = cardsQuery.eq("vocab_entries.review_topic", normalizeReviewTopic(topic));
  }
  if (excludedNotebookId) {
    cardsQuery = cardsQuery.or(excludeNotebookFilter(excludedNotebookId), { referencedTable: "vocab_entries" });
  }

  if (studyAll) {
    // Chế độ học tự do / củng cố toàn bộ
    cardsQuery = cardsQuery
      .order("last_review", { ascending: true, nullsFirst: true })
      .limit(safeLimit);
  } else {
    // Explicit new enrollment or previously scheduled due cards.
    cardsQuery = (newOnly?cardsQuery.eq("state",0):cardsQuery.neq("state",0))
      .lte("due", now.toISOString())
      .order("due", { ascending: true })
      .limit(safeLimit);
  }

  const { data, error } = await cardsQuery;

  if (error) {
    console.error("Lỗi getReviewCardsAction:", JSON.stringify(error, null, 2), error);
    return {
      cards: [],
      totalCardsCount: totalCardsCount ?? 0,
      notebookName,
      topicName: topic,
      error: "Không thể tải danh sách thẻ ôn lúc này.",
    };
  }

  // Không tự chuyển phiên đến hạn thành luyện tập tự do.
  // Người học phải chủ động chọn studyAll.

  // 3. Nếu không có thẻ nào đến hạn, tìm thời điểm thẻ sớm nhất kế tiếp
  let nextDueFormatted: string | undefined;
  if ((!data || data.length === 0)&&!studyAll&&!newOnly) {
    let upcomingQuery = supabase
      .from("review_cards")
      .select("due, vocab_entries!inner(notebook_id, metadata)")
      .eq("user_id", user.id)
      .neq("state",0)
      .gt("due", now.toISOString())
      .order("due", { ascending: true })
      .limit(1);

    if (notebookId) {
      upcomingQuery = upcomingQuery.eq("vocab_entries.notebook_id", notebookId);
    }
    if (topic) {
      upcomingQuery = upcomingQuery.eq("vocab_entries.review_topic", normalizeReviewTopic(topic));
    }
    if (excludedNotebookId) {
      upcomingQuery = upcomingQuery.or(excludeNotebookFilter(excludedNotebookId), { referencedTable: "vocab_entries" });
    }

    const { data: upcoming } = await upcomingQuery.single();

    if (upcoming?.due) {
      const d = new Date(upcoming.due);
      nextDueFormatted = d.toLocaleString("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }

  interface RawReviewRow {
    id: string;
    vocab_entry_id: string;
    user_id: string;
    state: number;
    stability: number;
    difficulty: number;
    due: string;
    last_review?: string | null;
    reps: number;
    lapses: number;
    learning_steps: number;
    vocab_entries: {
      id: string;
      word: string;
      lemma: string;
      meaning: string;
      context_sentence: string;
      context_translation?: string;
      part_of_speech?: string;
      phonetic?: string;
      metadata?: VocabMetadata;
    } | null;
  }

  const rawRows = (data || []) as unknown as RawReviewRow[];

  // 4. Chuẩn hóa và đính kèm thông tin xem trước của 4 nút chấm (previews)
  const cards: ReviewCardItem[] = rawRows
    .filter((row) => row.vocab_entries !== null)
    .map((row) => {
      const vocab = row.vocab_entries!;
      const dbCard: DBCardRow = {
        id: row.id,
        user_id: row.user_id,
        vocab_entry_id: row.vocab_entry_id,
        state: row.state,
        stability: Number(row.stability) || 0,
        difficulty: Number(row.difficulty) || 0,
        due: row.due,
        last_review: row.last_review,
        reps: row.reps,
        lapses: row.lapses,
        learning_steps: row.learning_steps,
      };

      // Practice buttons are self-assessments only; do not predict a changed due date.
      const previews = studyAll ? ([1,2,3,4] as const).map((rating)=>({
        rating, ratingLabel: FSRS_SHORT_LABELS[rating], intervalText: "Không đổi lịch", due: new Date(row.due)
      })) : previewFSRSRatings(dbCard, now);

      // Keep the saved sense authoritative. No word-only dictionary lookup may
      // replace the metadata of a polysemous word or regenerate template content.
      const metadata=learningMetadata(vocab.metadata)??{};
      const partOfSpeech=vocab.part_of_speech||"";
      const phonetic=vocab.phonetic||metadata.phonetic||"";
      return {
        id: row.id,
        vocab_entry_id: row.vocab_entry_id,
        user_id: row.user_id,
        word: vocab.word,
        lemma: vocab.lemma,
        meaning: vocab.meaning,
        context_sentence: vocab.context_sentence,
        context_translation: vocab.context_translation,
        part_of_speech: partOfSpeech,
        phonetic,
        audio_url: metadata.audio_url || "",
        metadata,
        state: row.state,
        stability: Number(row.stability) || 0,
        difficulty: Number(row.difficulty) || 0,
        due: row.due,
        last_review: row.last_review,
        reps: row.reps,
        lapses: row.lapses,
        learning_steps: row.learning_steps,
        previews,
      };
    });

  return {
    cards,
    nextDueFormatted,
    totalCardsCount: totalCardsCount ?? 0,
    notebookName,
    topicName: topic,
  };
}

/**
 * Server Action: Chấm điểm thẻ ôn tập bằng FSRS và ghi nhật ký lịch sử
 * BẤT BIẾN §4.6b, D-22, D-23:
 * - Tính toán cập nhật trạng thái thẻ bằng ts-fsrs
 * - Ghi bản ghi vào card_reviews (append-only) cùng giao dịch với cập nhật review_cards
 */
export async function submitCardRatingAction(
  cardId: string,
  rating: 1 | 2 | 3 | 4,
  expectedReps: number,
  evidence: RecallEvidence
): Promise<{
  success: boolean;
  nextDue?: string;
  error?: string;
}> {
  // 0. Kiểm tra tham số rating hợp lệ (chỉ chấp nhận 1, 2, 3, 4)
  if(typeof cardId!=="string"||!cardId.trim()||cardId.length>100)return {success:false,error:"Mã thẻ không hợp lệ."};
  if(!isRatingAllowed(evidence,rating))return {success:false,error:"Đánh giá không phù hợp với bằng chứng nhớ từ. Hãy luyện tự do hoặc chọn Lại."};
  if (!Number.isSafeInteger(expectedReps) || expectedReps < 0) return {success:false,error:"Phiên ôn đã cũ. Hãy tải lại phiên."};
  if (!rating || ![1, 2, 3, 4].includes(rating)) {
    return { success: false, error: "Đánh giá thẻ không hợp lệ (chỉ chấp nhận 1, 2, 3, 4)." };
  }

  const { user, supabase } = await getOptionalUser();

  if (!user) {
    return { success: false, error: "Vui lòng đăng nhập để chấm thẻ." };
  }

  // 1. Đọc thông tin thẻ hiện tại từ database (xác minh quyền sở hữu của user)
  const { data: cardRow, error: fetchError } = await supabase
    .from("review_cards")
    .select("*")
    .eq("id", cardId)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !cardRow) {
    return { success: false, error: "Không tìm thấy thẻ ôn tập này." };
  }

  const now = new Date();
  if (cardRow.reps !== expectedReps) return {success:false,error:"Thẻ đã được cập nhật. Hãy tải lại phiên."};
  if (!Number.isFinite(new Date(cardRow.due).getTime())) return {success:false,error:"Lịch ôn của thẻ không hợp lệ. Hãy tải lại phiên."};
  if (new Date(cardRow.due).getTime() > now.getTime()) return {success:false,error:"Thẻ chưa đến hạn. Hãy quay lại đúng lịch hoặc luyện tự do."};
  const dbCard: DBCardRow = {
    id: cardRow.id,
    user_id: cardRow.user_id,
    vocab_entry_id: cardRow.vocab_entry_id,
    state: cardRow.state,
    stability: Number(cardRow.stability) || 0,
    difficulty: Number(cardRow.difficulty) || 0,
    due: cardRow.due,
    last_review: cardRow.last_review,
    reps: cardRow.reps,
    lapses: cardRow.lapses,
    learning_steps: cardRow.learning_steps,
  };

  // 2. Tính toán lịch ôn kế tiếp với ts-fsrs trên server (D-22 & D-24)
  const { updatedCard, nextDue } = calculateFSRSReview(
    dbCard,
    rating,
    now
  );

  // 3. THỰC THI GIAO DỊCH NGUYÊN TỬ (ATOMIC TRANSACTION) TRÊN POSTGRESQL (P0.2)
  // Gọi RPC record_card_review_v2 qua createAdminClient (service_role)
  // để cập nhật review_cards và INSERT card_reviews trong cùng 1 transaction.
  const adminClient = createAdminClient();
  const { data: atomicResult, error: atomicError } = await adminClient.rpc(
    "record_card_review_v2",
    {
      p_card_id: cardId,
      p_user_id: user.id,
      p_expected_reps: expectedReps,
      p_new_state: updatedCard.state,
      p_new_stability: updatedCard.stability,
      p_new_difficulty: updatedCard.difficulty,
      p_new_due: updatedCard.due,
      p_new_last_review: updatedCard.last_review || now.toISOString(),
      p_new_reps: updatedCard.reps,
      p_new_lapses: updatedCard.lapses,
      p_rating: rating,
      p_new_learning_steps: updatedCard.learning_steps,
    }
  );

  const res = atomicResult as { success?: boolean; idempotent?: boolean; error?: string; message?: string } | null;

  // Legacy RPC may report a no-op as success without returning the committed card.
  // Never display a newly calculated schedule or count an uncommitted review.
  if (res?.idempotent) return { success: false, error: "Thẻ vừa được cập nhật. Hãy tải lại phiên để đồng bộ lịch ôn." };

  if (atomicError || !res?.success) {
    console.error("[FSRS_Review] Lỗi giao dịch nguyên tử:", atomicError?.code || res?.error || "UNKNOWN");
    const message = res?.error==="STALE_CARD" ? "Thẻ đã được cập nhật. Hãy tải lại phiên."
      : res?.error==="NOT_DUE" ? "Thẻ chưa đến hạn hoặc lịch đã thay đổi. Hãy tải lại phiên."
      : res?.error==="NOT_FOUND" ? "Không tìm thấy thẻ ôn tập này."
      : "Không thể lưu kết quả ôn tập. Hãy tải lại phiên trước khi thử lại.";
    return {success:false,error:message};
  }

  // 4. Ghi sự kiện analytics (không ảnh hưởng đến tính nguyên tử của dữ liệu)
  try { await trackEventAction("review_started", {card_id:cardId,rating}); }
  catch { /* A committed review must not become a failed response due to telemetry. */ }

  // The committed schedule is the only result. Do not calculate unused previews
  // after a successful transaction (a post-commit exception can appear as failure).
  return { success: true, nextDue: nextDue.toISOString() };
}

/**
 * Server Action: Lấy danh sách các chủ điểm (Topics) từ vựng của người dùng kèm số lượng thẻ
 * Giúp người học chia nhỏ kho từ vựng lớn (1000+ từ) thành các chủ đề nhỏ 10-15 từ
 */
export async function getReviewTopicsAction(notebookId?: string, excludeDeck?: string, activeTopic?:string): Promise<{
  topics: ReviewTopicInfo[];
  workload?:ReviewWorkload;
  error?: string;
}> {
  const { user, supabase } = await getOptionalUser();

  if (!user) {
    return { topics: [] };
  }

  const now = new Date().toISOString();

  interface QueryEntry {
    metadata?: { topic?: string };
    review_cards?:
      | Array<{ id: string; due: string | null; state?: number; reps?: number }>
      | { id: string; due: string | null; state?: number; reps?: number };
  }

  let excludedNotebookId: string | undefined;
  if (excludeDeck === "it-vocab") {
    const { data, error } = await supabase.from("notebooks").select("id")
      .eq("user_id", user.id).eq("name", IT_NOTEBOOK_NAME).maybeSingle();
    if (error) return { topics: [], error: "Không thể xác định phạm vi chủ điểm." };
    excludedNotebookId = data?.id;
  }
  const PAGE_SIZE = 1000;
  const allRows: QueryEntry[] = [];
  let from = 0;

  while (true) {
    let query = supabase
      .from("vocab_entries")
      .select(`
        id,
        metadata,
        notebook_id,
        review_cards (
          id,
          due,
          state,
          reps
        )
      `)
      .eq("user_id", user.id)
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);

    if (notebookId) {
      query = query.eq("notebook_id", notebookId);
    }

    if (excludedNotebookId) query = query.or(excludeNotebookFilter(excludedNotebookId));
    const { data, error } = await query;

    if (error || !data) {
      return { topics: [], error: "Không thể tải danh sách chủ điểm." };
    }

    const chunk = data as unknown as QueryEntry[];
    allRows.push(...chunk);

    if (chunk.length < PAGE_SIZE) {
      break;
    }
    from += PAGE_SIZE;
  }

  const map = new Map<string, { totalCount: number; dueCount: number; learnedCount: number; newCount:number }>();

  for (const item of allRows) {
    const topic = normalizeReviewTopic(item.metadata?.topic);
    if (!map.has(topic)) {
      map.set(topic, { totalCount: 0, dueCount: 0, learnedCount: 0,newCount:0 });
    }
    const stat = map.get(topic)!;
    stat.totalCount += 1;

    const cards = Array.isArray(item.review_cards)
      ? item.review_cards
      : item.review_cards
      ? [item.review_cards]
      : [];

    const firstCard = cards[0];
    if(isNewReviewCard(firstCard))stat.newCount++;
    if (isScheduledDue(firstCard,Date.parse(now))) {
      stat.dueCount += 1;
    }
    if (
      firstCard &&
      ((firstCard.reps !== undefined && firstCard.reps > 0) ||
        (firstCard.state !== undefined && firstCard.state > 0))
    ) {
      stat.learnedCount += 1;
    }
  }

  const topics: ReviewTopicInfo[] = Array.from(map.entries())
    .map(([name, stat]) => ({
      name,
      totalCount: stat.totalCount,
      dueCount: stat.dueCount,
      learnedCount: stat.learnedCount,
      newCount:stat.newCount,
    }))
    .sort((a, b) => b.dueCount - a.dueCount || a.name.localeCompare(b.name));

  const scopedCards=allRows.filter(row=>!activeTopic||normalizeReviewTopic(row.metadata?.topic)===normalizeReviewTopic(activeTopic)).flatMap(row=>Array.isArray(row.review_cards)?row.review_cards:row.review_cards?[row.review_cards]:[]);
  return {topics,workload:reviewWorkload(scopedCards,Date.parse(now))};
}

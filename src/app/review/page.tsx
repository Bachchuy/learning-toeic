import { requireUser } from "@/shared/auth";
import { cookies } from "next/headers";
import { IT_REVIEW_COOKIE, includesItVocab } from "@/core/review-scope";
import {
  getReviewCardsAction,
  getReviewTopicsAction,
} from "@/features/review/actions";
import { getNotebooksAction } from "@/features/vocab/actions";
import { ReviewView } from "@/features/review/components/review-view";
import {
  buildReviewFilterKey,
  parseReviewLimit,
} from "@/features/review/review-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Ôn tập FSRS Spaced Repetition",
  description: "Ôn tập ngắt quãng từ vựng TOEIC với thuật toán FSRS và câu ngữ cảnh đục lỗ",
};

interface ReviewPageProps {
  searchParams: Promise<{
    notebookId?: string;
    topic?: string;
    limit?: string;
    studyAll?: string;
    newOnly?: string;
    excludeDeck?: string;
  }>;
}

export default async function ReviewPage({ searchParams }: ReviewPageProps) {
  await requireUser({ redirectTo: "/review" });

  const { notebookId, topic, limit, studyAll, newOnly, excludeDeck: requestedExcludeDeck } = (await searchParams) || {};
  const includeIt = includesItVocab((await cookies()).get(IT_REVIEW_COOKIE)?.value);
  const excludeDeck = requestedExcludeDeck === "it-vocab" || (!notebookId && !includeIt) ? "it-vocab" : undefined;
  const isStudyAll = studyAll === "true";
  const isNewOnly=!isStudyAll&&newOnly==="true";
  const parsedLimit=Math.min(isNewOnly?20:100,parseReviewLimit(limit));

  const [
    { cards, nextDueFormatted, totalCardsCount, notebookName, topicName, error },
    notebooks,
    { topics,workload },
  ] = await Promise.all([
    getReviewCardsAction({
      notebookId,
      topic,
      limit: parsedLimit,
      studyAll: isStudyAll,
      newOnly: isNewOnly,
      excludeDeck,
    }),
    getNotebooksAction(),
    getReviewTopicsAction(notebookId, excludeDeck,topic),
  ]);

  const filterKey = buildReviewFilterKey({
    notebookId,
    topic,
    limit: parsedLimit,
    studyAll: isStudyAll,
    newOnly: isNewOnly,
    excludeDeck,
  });

  return (
    <ReviewView
      key={filterKey}
      filterKey={filterKey}
      initialCards={cards}
      initialLoadError={error}
      nextDueFormatted={nextDueFormatted}
      totalCardsCount={totalCardsCount}
      notebookName={notebookName}
      topicName={topicName}
      notebookId={notebookId}
      currentTopic={topic}
      currentLimit={parsedLimit}
      currentStudyAll={isStudyAll}
      currentNewOnly={isNewOnly}
      currentExcludeDeck={excludeDeck}
      notebooks={notebooks}
      topics={topics}
      workload={workload}
    />
  );
}

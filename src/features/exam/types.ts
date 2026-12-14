import type {
  ReadingQuestionItem,
  ExamReadingEvaluation,
  QuestionGradingResult,
} from "@/core/examReading";
import type {
  ListeningPart,
  ListeningDialogueLine,
  ListeningQuestionItem,
  ListeningGroupItem,
  RawListeningContent,
  ExamListeningData,
  ListeningAnswerKey,
  ListeningQuestionGradingResult,
  ListeningPartScoreBreakdown,
  ExamListeningEvaluation,
} from "@/core/examListening";

export interface ExamMetaSummary {
  id: string;
  slug: string;
  title: string;
  description: string;
  exam_type: string;
  target_score: number;
  duration_minutes: number;
  total_questions: number;
  parts_summary: {
    part5: number;
    part6: number;
    part7: number;
    totalReading: number;
  };
}

export interface ReadingExamData {
  examSetId: string;
  slug: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  questions: ReadingQuestionItem[];
}

export type ExamMode = "reading" | "listening";

export type ExamScope = {
  ownerKey: string; // Opaque account + set + skill, not an authentication credential.
  paperVersion: string; // Digest of the actual question content, including option order.
};

export type AttemptLookup = {
  examSetId: string;
  mode: ExamMode;
  ownerKey: string;
  paperVersion: string | null; // null only for previously issued nonce-only attempts
  submissionToken: string;
};

export type AttemptRecovery =
  | { status: "completed"; attemptId: string; rawScore: number; scaledScore: number; seconds: number }
  | { status: "not-found" | "unavailable" | "unauthorized" | "invalid" };

export interface SubmitExamPayload {
  scope?: ExamScope; // Old clients use the original v1 idempotency key.
  submissionToken: string;
  examSetId: string;
  userAnswers: Record<string, number>; // { [questionId]: selectedIndex (0..3) }
  timeSpentSeconds: number;
}

export interface SubmitExamResult {
  success: boolean;
  attemptId?: string;
  conflict?: boolean;
  scopeChanged?: boolean;
  checkReceipt?: boolean;
  evaluation?: ExamReadingEvaluation;
  error?: string;
}

export interface SubmitListeningExamResult {
  success: boolean;
  attemptId?: string;
  conflict?: boolean;
  scopeChanged?: boolean;
  checkReceipt?: boolean;
  evaluation?: ExamListeningEvaluation;
  error?: string;
}

export interface ExamAttemptHistoryItem {
  id: string;
  examSetId: string;
  examSlug: string | null;
  examTitle: string;
  submittedAt: string;
  timeSpentSeconds: number;
  correctCountReading: number;
  scoreReading: number;
  correctCountListening: number;
  scoreListening: number;
  totalScore: number;
  examMode: "reading" | "listening" | "full";
  accuracyPercentage: number | null;
}

export type {
  ReadingQuestionItem,
  ExamReadingEvaluation,
  QuestionGradingResult,
  ListeningPart,
  ListeningDialogueLine,
  ListeningQuestionItem,
  ListeningGroupItem,
  RawListeningContent,
  ExamListeningData,
  ListeningAnswerKey,
  ListeningQuestionGradingResult,
  ListeningPartScoreBreakdown,
  ExamListeningEvaluation,
};

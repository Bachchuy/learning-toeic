import { createHash } from "node:crypto";
import type { createAdminClient } from "@/lib/supabase/admin";
import type { ExamReadingEvaluation, ExamListeningEvaluation, ExamMode, ExamScope } from "./types";

type Identity = {
  userId: string;
  examSetId: string;
  mode: ExamMode;
  token: string;
  paperVersion?: string;
};
type Attempt = Identity & {
  answers: Record<string, number>;
  evaluation: ExamReadingEvaluation | ExamListeningEvaluation;
};

function digest(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function examOwnerKey(userId: string, examSetId: string, mode: ExamMode) {
  return digest(["exam-owner", userId, examSetId, mode]);
}

export function examScope(userId: string, examSetId: string, mode: ExamMode, content: unknown): ExamScope {
  return {
    ownerKey: examOwnerKey(userId, examSetId, mode),
    paperVersion: digest(["exam-paper-v1", mode, content]),
  };
}

// Derive a UUIDv8 from a server-authenticated scope, never use an arbitrary
// client-supplied row id. The existing exam_attempts.id PRIMARY KEY arbitrates
// concurrent requests; no history rewrite, new constraint or migration needed.
export function attemptId({ userId, examSetId, mode, token, paperVersion }: Identity) {
  const hash = digest(paperVersion
    ? ["exam-v2", userId, examSetId, mode, paperVersion, token]
    : ["exam-v1", userId, examSetId, mode, token]);
  const variant = ((parseInt(hash[16], 16) & 3) | 8).toString(16);
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-8${hash.slice(13, 16)}-${variant}${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

export async function persistAttempt(
  db: ReturnType<typeof createAdminClient>,
  input: Attempt
): Promise<{ status: "saved"; id: string; seconds: number } | { status: "failed" | "conflict" }> {
  const { userId, examSetId, mode, answers, evaluation } = input;
  const id = attemptId(input);
  // A delayed retry can carry a different clock. Keep the originally committed
  // duration. A different answer or grading revision must never replace history.
  const fingerprint = digest([
    Object.keys(answers).sort().map(key => [key, answers[key]]),
    { ...evaluation, timeSpentSeconds: 0 },
  ]);
  const { data, error } = await db.from("exam_attempts")
    .insert({
      id,
      user_id: userId,
      exam_set_id: examSetId,
      status: "completed",
      submitted_at: new Date().toISOString(),
      time_spent_seconds: evaluation.timeSpentSeconds,
      user_answers: answers,
      [`correct_count_${mode}`]: evaluation.rawScore,
      [`score_${mode}`]: evaluation.scaledScore,
      total_score: evaluation.scaledScore,
      detailed_results: {
        mode,
        parts: evaluation.parts,
        accuracyPercentage: evaluation.accuracyPercentage,
        submission_fingerprint: fingerprint,
        paper_version: input.paperVersion ?? null,
      },
    })
    .select("id")
    .maybeSingle();

  if (!error && data?.id) {
    return { status: "saved", id: data.id, seconds: evaluation.timeSpentSeconds };
  }
  if (error?.code !== "23505") return { status: "failed" };

  // Only read a completed row scoped to this user, paper, skill and nonce.
  const { data: saved, error: readError } = await db.from("exam_attempts")
    .select("id,time_spent_seconds,detailed_results")
    .eq("id", id)
    .eq("user_id", userId)
    .eq("exam_set_id", examSetId)
    .eq("status", "completed")
    .maybeSingle();
  if (readError || saved?.id !== id || saved.detailed_results?.mode !== mode) {
    return { status: "failed" };
  }
  if (saved.detailed_results.submission_fingerprint !== fingerprint) return { status: "conflict" };
  return { status: "saved", id, seconds: saved.time_spent_seconds };
}

import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCreateClient = vi.fn();
const mockCreateAdminClient = vi.fn();
const mockGetOptionalUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => mockCreateClient(),
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => mockCreateAdminClient(),
}));

vi.mock("@/shared/auth", () => ({
  getOptionalUser: () => mockGetOptionalUser(),
}));

import { examScope } from "./persist-attempt";
import {
  recoverExamAttemptAction,
  getExamListAction,
  submitReadingExamAction,
  submitListeningExamAction,
} from "./actions";

describe("exam server actions — Findings 1, 2, 3", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Finding 3: getExamListAction (DB-only, no MOCK_TESTS fallback)", () => {
    it("trả về mảng rỗng [] khi DB không có đề published nào", async () => {
      mockCreateClient.mockResolvedValue({
        from: () => ({
          select: () => ({
            eq: () => ({
              order: async () => ({ data: [], error: null }),
            }),
          }),
        }),
      });

      const list = await getExamListAction();
      expect(list).toEqual([]);
    });

    it("trả về mảng rỗng [] khi truy vấn DB gặp lỗi", async () => {
      mockCreateClient.mockResolvedValue({
        from: () => ({
          select: () => ({
            eq: () => ({
              order: async () => ({
                data: null,
                error: { message: "connection failed" },
              }),
            }),
          }),
        }),
      });

      const list = await getExamListAction();
      expect(list).toEqual([]);
    });

    it("trả về danh sách đề thi khi DB có đề status = published", async () => {
      const eqSpy = vi.fn().mockReturnValue({
        order: async () => ({
          data: [
            {
              id: "exam-pub-1",
              slug: "ets-2024-test-1",
              title: "ETS TOEIC 2024 Test 1",
              description: "Đề chuẩn ETS",
              exam_type: "full",
              target_score: 650,
              duration_minutes: 75,
              total_questions: 100,
              parts_summary: { part5: 30, part6: 16, part7: 54, totalReading: 100 },
            },
          ],
          error: null,
        }),
      });

      mockCreateClient.mockResolvedValue({
        from: () => ({
          select: () => ({
            eq: eqSpy,
          }),
        }),
      });

      const list = await getExamListAction();
      expect(eqSpy).toHaveBeenCalledWith("status", "published");
      expect(list).toHaveLength(1);
      expect(list[0]?.slug).toBe("ets-2024-test-1");
    });
  });

  describe("Finding 1 & 2: submitReadingExamAction & submitListeningExamAction", () => {
    const sampleReadingExam = {
      id: "exam-1",
      slug: "ets-test-1",
      title: "ETS Test 1",
      content: {
        reading: {
          part5: [
            {
              id: "q101",
              stem: "The report _____ yesterday.",
              options: ["finish", "finished", "was finished", "finishing"],
            },
          ],
        },
      },
    };

    const sampleListeningExam = {
      id: "exam-1",
      slug: "ets-test-1",
      title: "ETS Test 1",
      content: {
        listening: {
          part1: [
            {
              id: "q1",
              questionNumber: 1,
              options: ["A", "B", "C", "D"],
            },
          ],
        },
      },
    };

    it("từ chối đề Reading draft/retired (thiếu status = published), không đọc exam_set_answers và không ghi exam_attempts", async () => {
      mockGetOptionalUser.mockResolvedValue({ user: { id: "user-1" } });

      const eqCalls: Array<[string, unknown]> = [];
      const answersSelectSpy = vi.fn();
      const attemptsInsertSpy = vi.fn();

      mockCreateAdminClient.mockReturnValue({
        from: (table: string) => {
          if (table === "exam_sets") {
            const builder = {
              select: () => builder,
              eq: (col: string, val: unknown) => {
                eqCalls.push([col, val]);
                return builder;
              },
              maybeSingle: async () => ({ data: null, error: null }),
            };
            return builder;
          }
          if (table === "exam_set_answers") {
            return { select: answersSelectSpy };
          }
          if (table === "exam_attempts") {
            return { insert: attemptsInsertSpy };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      });

      const res = await submitReadingExamAction({
        examSetId: "draft-exam-id",
        submissionToken: "a".repeat(32),
        userAnswers: { q101: 2 },
        timeSpentSeconds: 120,
      });

      expect(res.success).toBe(false);
      expect(eqCalls).toContainEqual(["id", "draft-exam-id"]);
      expect(eqCalls).toContainEqual(["status", "published"]);
      expect(answersSelectSpy).not.toHaveBeenCalled();
      expect(attemptsInsertSpy).not.toHaveBeenCalled();
    });

    it("từ chối đề Listening draft/retired (thiếu status = published), không đọc exam_set_answers và không ghi exam_attempts", async () => {
      mockGetOptionalUser.mockResolvedValue({ user: { id: "user-1" } });

      const eqCalls: Array<[string, unknown]> = [];
      const answersSelectSpy = vi.fn();
      const attemptsInsertSpy = vi.fn();

      mockCreateAdminClient.mockReturnValue({
        from: (table: string) => {
          if (table === "exam_sets") {
            const builder = {
              select: () => builder,
              eq: (col: string, val: unknown) => {
                eqCalls.push([col, val]);
                return builder;
              },
              maybeSingle: async () => ({ data: null, error: null }),
            };
            return builder;
          }
          if (table === "exam_set_answers") {
            return { select: answersSelectSpy };
          }
          if (table === "exam_attempts") {
            return { insert: attemptsInsertSpy };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      });

      const res = await submitListeningExamAction({
        examSetId: "retired-exam-id",
        submissionToken: "a".repeat(32),
        userAnswers: { q1: 1 },
        timeSpentSeconds: 90,
      });

      expect(res.success).toBe(false);
      expect(eqCalls).toContainEqual(["id", "retired-exam-id"]);
      expect(eqCalls).toContainEqual(["status", "published"]);
      expect(answersSelectSpy).not.toHaveBeenCalled();
      expect(attemptsInsertSpy).not.toHaveBeenCalled();
    });

    it.each(["reading", "listening"] as const)("recovers the exact %s receipt without regrading or leaking answers", async (mode) => {
      const reading = mode === "reading";
      const submit = reading ? submitReadingExamAction : submitListeningExamAction;
      const exam = reading ? sampleReadingExam : sampleListeningExam;
      const content = reading ? sampleReadingExam.content.reading : sampleListeningExam.content.listening;
      const qid = reading ? "q101" : "q1";
      const scope = examScope("actor", exam.id, mode, content);
      const payload = { examSetId: exam.id, scope, submissionToken: "7".repeat(32),
        userAnswers: { [qid]: 0 }, timeSpentSeconds: 57 };
      const lookup = { mode, ...scope, examSetId: exam.id, submissionToken: payload.submissionToken };
      const rows = new Map<string, Record<string, unknown>>();
      let readingFailed = false;
      const readOnly = vi.fn((table: string) => {
        expect(table).toBe("exam_attempts");
        const filters = new Map<string, string>();
        const query = {
          select: (cols: string) => {
            expect(cols).not.toContain("user_answers");
            return query;
          },
          eq: (k: string, v: string) => { filters.set(k, v); return query; },
          maybeSingle: async () => {
            expect(filters.get("user_id")).toBe("actor");
            expect(filters.get("exam_set_id")).toBe(exam.id);
            expect(filters.get("status")).toBe("completed");
            const row = rows.get(filters.get("id")!);
            return { data: row ?? null, error: readingFailed ? { code: "NETWORK" } : null };
          },
        };
        return query;
      });
      mockGetOptionalUser.mockResolvedValue({ user: { id: "actor" }, supabase: { from: readOnly } });
      mockCreateAdminClient.mockReturnValue({
        from(table: string) {
          let pending: Record<string, unknown> | undefined;
          const filters = new Map<string, string>();
          const query = {
            select: () => query,
            eq: (key: string, val: string) => { filters.set(key, val); return query; },
            in: async () => ({ data: [{ question_id: qid, part: reading ? 5 : 1, correct_index: 2,
              correct_answer: "C", explanation: "Secret", explanation_vi: "Giải thích" }], error: null }),
            insert: (row: Record<string, unknown>) => { pending = row; return query; },
            maybeSingle: async () => {
              if (table === "exam_sets") return { data: exam, error: null };
              if (table !== "exam_attempts") throw Error("Unexpected table");
              if (!pending) return { data: rows.get(filters.get("id")!), error: null };
              const id = String(pending.id);
              if (rows.has(id)) return { data: null, error: { code: "23505" } };
              rows.set(id, pending);
              return { data: null, error: { code: "NETWORK" } }; // committed but response lost
            },
          };
          return query;
        },
      });

      expect(await recoverExamAttemptAction(lookup)).toEqual({ status: "not-found" });
      expect(await submit({ ...payload, scope: { ...scope, paperVersion: "f".repeat(64) } }))
        .toMatchObject({ success: false, scopeChanged: true });
      expect(rows.size).toBe(0);
      expect(await submit(payload)).toMatchObject({ success: false, checkReceipt: true });
      expect(rows.size).toBe(1);
      const retry = await submit({ ...payload, timeSpentSeconds: 83 });
      expect(retry).toMatchObject({ success: true, evaluation: { rawScore: 0, timeSpentSeconds: 57 } });
      expect(await submit({ ...payload, userAnswers: { [qid]: 2 } })).toMatchObject({ conflict: true });
      mockCreateAdminClient.mockClear();
      const id = [...rows.keys()][0];
      expect(await recoverExamAttemptAction(lookup)).toEqual({
        status: "completed", attemptId: id, rawScore: 0, scaledScore: retry.evaluation?.scaledScore, seconds: 57,
      });
      expect(await recoverExamAttemptAction({ ...lookup, paperVersion: "f".repeat(64) })).toEqual({ status: "not-found" });
      expect(await recoverExamAttemptAction({ ...lookup, submissionToken: "malformed" })).toEqual({ status: "invalid" });
      expect(await recoverExamAttemptAction({ ...lookup, mode: reading ? "listening" : "reading" })).toEqual({ status: "unauthorized" });
      expect(await recoverExamAttemptAction({ ...lookup, examSetId: "other" })).toEqual({ status: "unauthorized" });
      readingFailed = true;
      expect(await recoverExamAttemptAction(lookup)).toEqual({ status: "unavailable" });
      readingFailed = false;
      const original = rows.get(id)!;
      for (const mismatch of [{ user_id: "outsider" }, { status: "abandoned" }, { exam_set_id: "other" },
        { detailed_results: { mode, paper_version: "different" } }, { id: "other" }]) {
        rows.set(id, { ...original, ...mismatch });
        expect(await recoverExamAttemptAction(lookup)).toEqual({ status: "unavailable" });
      }
      readOnly.mockClear();
      mockGetOptionalUser.mockResolvedValueOnce({ user: null }).mockResolvedValueOnce({ user: { id: "second-account" }, supabase: { from: readOnly } });
      expect(await recoverExamAttemptAction(lookup)).toEqual({ status: "unauthorized" });
      expect(await recoverExamAttemptAction(lookup)).toEqual({ status: "unauthorized" });
      expect(readOnly).not.toHaveBeenCalled();
      expect(mockCreateAdminClient).not.toHaveBeenCalled();
      expect(rows.size).toBe(1);
    });

    it.each(["reading", "listening"] as const)("one durable %s result on retry; edits cannot overwrite it", async (mode) => {
      const reading = mode === "reading";
      const submit = reading ? submitReadingExamAction : submitListeningExamAction;
      const qid = reading ? "q101" : "q1";
      const rows = new Map<string, Record<string, unknown>>();
      let actor = "user-1";
      mockGetOptionalUser.mockImplementation(async () => ({ user: { id: actor } }));
      mockCreateAdminClient.mockReturnValue({
        from(table: string) {
          const filters = new Map<string, string>();
          let pending: Record<string, unknown> | undefined;
          const query = {
            select: () => query,
            eq: (key: string, value: string) => { filters.set(key, value); return query; },
            in: async () => ({ data: [{ question_id: qid, part: reading ? 5 : 1, correct_index: 2,
              correct_answer: "C", explanation: "Answer", explanation_vi: "Giải thích" }], error: null }),
            insert: (row: Record<string, unknown>) => { pending = row; return query; },
            maybeSingle: async () => {
              if (table === "exam_sets") return { data: reading ? sampleReadingExam : sampleListeningExam, error: null };
              if (table !== "exam_attempts") throw Error("Unexpected table");
              if (pending) {
                const id = String(pending.id || crypto.randomUUID());
                if (rows.has(id)) return { data: null, error: { code: "23505" } };
                rows.set(id, { ...pending, id });
                // First insert committed but its response was lost.
                if (rows.size === 1) return { data: null, error: { code: "NETWORK" } };
                return { data: { id }, error: null };
              }
              expect(filters.get("user_id")).toBe(actor);
              expect(filters.get("exam_set_id")).toBe("exam-1");
              expect(filters.get("status")).toBe("completed");
              const found = [...rows.values()].find(row => [...filters].every(([k, v]) => row[k] === v));
              return { data: found ?? null, error: null };
            },
          };
          return query;
        },
      });
      const payload = { examSetId: "exam-1", submissionToken: "a".repeat(32),
        userAnswers: { [qid]: 2 }, timeSpentSeconds: 30 };
      expect((await submit(payload)).success).toBe(false);
      const [retry, duplicate] = await Promise.all([
        submit({ ...payload, timeSpentSeconds: 38 }), submit(payload),
      ]);
      expect(rows.size).toBe(1);
      expect(retry.success).toBe(true);
      expect(retry.attemptId).toBe([...rows.keys()][0]);
      expect(duplicate.attemptId).toBe(retry.attemptId);
      expect(retry.evaluation?.timeSpentSeconds).toBe(30);
      const edited = await submit({ ...payload, userAnswers: { [qid]: 0 } });
      expect(edited).toMatchObject({ success: false, conflict: true });
      expect(edited.evaluation).toBeUndefined();
      expect(rows.size).toBe(1);
      expect((await submit({ ...payload, submissionToken: "b".repeat(32) })).success).toBe(true);
      actor = "user-2";
      expect((await submit(payload)).success).toBe(true);
      expect(rows.size).toBe(3);
      expect((await submit({ ...payload, submissionToken: "" })).success).toBe(false);
      expect(rows.size).toBe(3);
    });

    it("trả về success: false khi INSERT exam_attempts thất bại hoặc thiếu bản ghi trả về (Reading & Listening)", async () => {
      mockGetOptionalUser.mockResolvedValue({ user: { id: "user-1" } });

      const makeAdminMock = (
        examRow: unknown,
        partNum: number,
        questionId: string,
        insertResult: { data: { id: string } | null; error: unknown }
      ) => ({
        from: (table: string) => {
          if (table === "exam_sets") {
            const builder = {
              select: () => builder,
              eq: () => builder,
              maybeSingle: async () => ({ data: examRow, error: null }),
            };
            return builder;
          }
          if (table === "exam_set_answers") {
            return {
              select: () => ({
                eq: () => ({
                  in: async () => ({
                    data: [
                      {
                        question_id: questionId,
                        part: partNum,
                        correct_answer: "C",
                        correct_index: 2,
                        evidence: null,
                        explanation: "Explanation",
                        explanation_vi: "Giải thích",
                      },
                    ],
                    error: null,
                  }),
                }),
              }),
            };
          }
          if (table === "exam_attempts") {
            return {
              insert: () => ({
                select: () => ({
                  maybeSingle: async () => insertResult,
                }),
              }),
            };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      });

      // 1. Reading: INSERT trả lỗi DB
      mockCreateAdminClient.mockReturnValue(
        makeAdminMock(sampleReadingExam, 5, "q101", {
          data: null,
          error: { message: "insert failed" },
        })
      );
      const readingErrRes = await submitReadingExamAction({
        examSetId: "exam-1",
        submissionToken: "a".repeat(32),
        userAnswers: { q101: 2 },
        timeSpentSeconds: 300,
      });
      expect(readingErrRes.success).toBe(false);
      expect(readingErrRes.evaluation).toBeUndefined();

      // 2. Reading: INSERT không trả về bản ghi (data: null)
      mockCreateAdminClient.mockReturnValue(
        makeAdminMock(sampleReadingExam, 5, "q101", {
          data: null,
          error: null,
        })
      );
      const readingNullRes = await submitReadingExamAction({
        examSetId: "exam-1",
        submissionToken: "a".repeat(32),
        userAnswers: { q101: 2 },
        timeSpentSeconds: 300,
      });
      expect(readingNullRes.success).toBe(false);

      // 3. Listening: INSERT trả lỗi DB
      mockCreateAdminClient.mockReturnValue(
        makeAdminMock(sampleListeningExam, 1, "q1", {
          data: null,
          error: { message: "insert failed" },
        })
      );
      const listeningErrRes = await submitListeningExamAction({
        examSetId: "exam-1",
        submissionToken: "a".repeat(32),
        userAnswers: { q1: 2 },
        timeSpentSeconds: 200,
      });
      expect(listeningErrRes.success).toBe(false);
      expect(listeningErrRes.evaluation).toBeUndefined();

      // 4. Đường thành công (Reading & Listening published + INSERT trả về id)
      mockCreateAdminClient.mockReturnValue(
        makeAdminMock(sampleReadingExam, 5, "q101", {
          data: { id: "attempt-reading-ok" },
          error: null,
        })
      );
      const readingOkRes = await submitReadingExamAction({
        examSetId: "exam-1",
        submissionToken: "a".repeat(32),
        userAnswers: { q101: 2 },
        timeSpentSeconds: 300,
      });
      expect(readingOkRes.success).toBe(true);
      expect(readingOkRes.attemptId).toBe("attempt-reading-ok");
      expect(readingOkRes.evaluation?.rawScore).toBe(1);

      mockCreateAdminClient.mockReturnValue(
        makeAdminMock(sampleListeningExam, 1, "q1", {
          data: { id: "attempt-listening-ok" },
          error: null,
        })
      );
      const listeningOkRes = await submitListeningExamAction({
        examSetId: "exam-1",
        submissionToken: "a".repeat(32),
        userAnswers: { q1: 2 },
        timeSpentSeconds: 200,
      });
      expect(listeningOkRes.success).toBe(true);
      expect(listeningOkRes.attemptId).toBe("attempt-listening-ok");
      expect(listeningOkRes.evaluation?.rawScore).toBe(1);
    });
  });
});

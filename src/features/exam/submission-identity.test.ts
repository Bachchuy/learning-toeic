import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createExamSession, type Recovery, type SessionPaper } from "./submission-identity";

const paper: SessionPaper = {
  examSetId: "exam",
  scope: { ownerKey: "1".repeat(64), paperVersion: "2".repeat(64) },
  durationMinutes: 45,
  questions: [{ id: "q", options: ["A", "B", "C"] }],
};
const items = new Map<string, string>();
const recover = vi.fn<Recovery>();
const session = () => createExamSession(paper, "listening", recover);
const receipt = { status: "completed", attemptId: "id", rawScore: 0, scaledScore: 5, seconds: 71 } as const;

describe("exam draft lifecycle", () => {
  beforeEach(() => {
    recover.mockReset().mockResolvedValue({ status: "not-found" });
    items.clear();
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => items.set(key, value),
      removeItem: (key: string) => items.delete(key),
    });
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

  it("retains answers + nonce + absolute deadline, rotates on retake and ignores late acknowledgement", async () => {
    vi.useFakeTimers();
    const first = await session().open();
    if (first.status !== "active") throw Error("Expected active");
    const draft = { ...first.draft, answers: { q: 0 } };
    expect(draft.token).toMatch(/^[0-9a-f]{32}$/);
    expect(session().save(draft)).toBe(true);
    vi.advanceTimersByTime(20000);
    expect(await session().open()).toEqual({ status: "active", draft, saved: true });
    expect(recover).toHaveBeenCalledWith(expect.objectContaining({ submissionToken: draft.token }));
    const next = session().start(true);
    if (next.status !== "active") throw Error("Expected active");
    expect(next.draft.token).not.toBe(draft.token);
    session().acknowledge(draft.token);
    expect(session().save(draft)).toBe(false);
    expect(await session().open()).toEqual(next);
    session().acknowledge(next.draft.token);
    expect(items.size).toBe(0);
  });

  it("never applies a draft across account, skill, set, revision or incompatible options", async () => {
    const initial = await session().open();
    if (initial.status !== "active") throw Error("Expected active");
    session().save({ ...initial.draft, answers: { q: 2 } });
    for (const scoped of [
      createExamSession({ ...paper, scope: { ...paper.scope, ownerKey: "a".repeat(64) } }, "listening", recover),
      createExamSession(paper, "reading", recover),
      createExamSession({ ...paper, examSetId: "other" }, "listening", recover),
    ]) {
      const fresh = await scoped.open();
      if (fresh.status !== "active") throw Error("Expected new draft");
      expect(fresh.draft.token).not.toBe(initial.draft.token);
      expect(fresh.draft.answers).toEqual({});
    }
    const changed = { ...paper, scope: { ...paper.scope, paperVersion: "0".repeat(64) } };
    expect((await createExamSession(changed, "listening", recover).open()).status).toBe("changed");
    const bad = { ...paper, questions: [{ id: "q", options: ["A", "B"] }] };
    expect((await createExamSession(bad, "listening", recover).open()).status).toBe("corrupt");
    expect(await session().open()).toMatchObject({ draft: { answers: { q: 2 } } });
  });

  it("keeps the exact pending choices if lookup fails; only a confirmed miss resumes", async () => {
    const initial = await session().open();
    if (initial.status !== "active") throw Error("Expected active");
    const draft = { ...initial.draft, answers: { q: 1 }, pending: true };
    session().save(draft);
    recover.mockResolvedValueOnce({ status: "unauthorized" }).mockRejectedValueOnce(Error("offline"))
      .mockResolvedValueOnce({ status: "not-found" }).mockResolvedValueOnce(receipt);
    expect((await session().open()).status).toBe("unauthorized");
    expect((await session().open()).status).toBe("unavailable");
    expect(await session().open()).toEqual({ status: "active", draft, saved: true });
    expect(await session().open()).toEqual(receipt);
    expect(recover).toHaveBeenCalledWith({
      examSetId: paper.examSetId, mode: "listening", ...paper.scope, submissionToken: draft.token,
    });
    expect(items.size).toBe(0);
  });

  it("recovers an old nonce-only receipt without adopting the old token for another account", async () => {
    const token = "a".repeat(32);
    const key = "toeic:pending-exam:listening:exam";
    items.set(key, token);
    recover.mockResolvedValueOnce(receipt);
    expect(await session().open()).toEqual(receipt);
    expect(recover).toHaveBeenCalledWith(expect.objectContaining({ paperVersion: null, submissionToken: token }));
    expect(items.size).toBe(0);
    items.set(key, token);
    recover.mockResolvedValueOnce({ status: "not-found" });
    const fresh = await session().open();
    if (fresh.status !== "active") throw Error("Expected active");
    expect(fresh.draft.token).not.toBe(token);
    expect(items.get(key)).toBe(token);
  });

  it("looks up the committed result even if quota prevented the pending marker from being written", async () => {
    const initial = await session().open();
    if (initial.status !== "active") throw Error("Expected active");
    const original = sessionStorage.setItem;
    sessionStorage.setItem = () => { throw Error("quota"); };
    expect(session().save({ ...initial.draft, answers: { q: 1 }, pending: true })).toBe(false);
    sessionStorage.setItem = original;
    recover.mockResolvedValueOnce(receipt);
    expect(await session().open()).toEqual(receipt);
    expect(recover).toHaveBeenCalledWith(expect.objectContaining({ submissionToken: initial.draft.token }));
    expect(items.size).toBe(0);
  });

  it("signals blocked storage and can still check the in-memory token", async () => {
    vi.stubGlobal("sessionStorage", { getItem() { throw Error("blocked"); } });
    const first = await session().open();
    if (first.status !== "active") throw Error("Expected active");
    expect(first.saved).toBe(false);
    const pending = { ...first.draft, pending: true, answers: { q: 1 } };
    expect(session().save(pending)).toBe(false);
    recover.mockResolvedValueOnce({ status: "not-found" });
    expect(await session().open(pending)).toEqual({ status: "active", draft: pending, saved: false });
  });

  it("never silently overwrites malformed storage, including after lookup timeout", async () => {
    vi.useFakeTimers();
    const initial = await session().open();
    if (initial.status !== "active") throw Error("Expected active");
    session().save({ ...initial.draft, pending: true });
    recover.mockImplementationOnce(() => new Promise(() => {}));
    const checking = session().open();
    await vi.advanceTimersByTimeAsync(21000);
    expect(await checking).toEqual({ status: "unavailable" });
    expect(items.size).toBe(1);
    const k = [...items.keys()][0];
    items.set(k, "{");
    expect(await session().open()).toEqual({ status: "corrupt" });
    expect(items.get(k)).toBe("{");
  });
});

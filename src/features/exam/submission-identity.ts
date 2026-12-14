import type { AttemptLookup, AttemptRecovery, ExamMode, ExamScope } from "./types";

export type SessionPaper = {
  examSetId: string;
  scope: ExamScope;
  durationMinutes: number;
  questions: { id: string; options: readonly string[] }[];
};

export type Draft = {
  token: string;
  version: string;
  deadline: number;
  answers: Record<string, number>;
  pending: boolean;
};

export type Recovery = (request: AttemptLookup) => Promise<AttemptRecovery>;
export type OpenAttempt =
  | { status: "active"; draft: Draft; saved: boolean }
  | { status: "corrupt" | "changed" | "unauthorized" | "unavailable" }
  | (Extract<AttemptRecovery, { status: "completed" }> & { storageWarning?: true });

// Keep the original nonce for server verification, not answers, scores or a second timer.
type Completed = { completed: true; token: string; version: string; legacy?: true };

function parseStored(json: string): Draft | Completed | null {
  try {
    const d = JSON.parse(json);
    if (!d || typeof d.token !== "string" || !/^[0-9a-f]{32}$/.test(d.token) ||
      typeof d.version !== "string" || !/^[0-9a-f]{64}$/.test(d.version)) return null;
    if ("completed" in d) {
      if (d.completed !== true || ("legacy" in d && d.legacy !== true) ||
        Object.keys(d).some(k => !["completed", "token", "version", "legacy"].includes(k))) return null;
      return d;
    }
    if (Number.isSafeInteger(d.deadline) && d.deadline > 0 &&
      typeof d.pending === "boolean" && d.answers && typeof d.answers === "object" &&
      !Array.isArray(d.answers)) return d;
  } catch { /* Never overwrite invalid data on mount. */ }
  return null;
}

// A never-resolving request must leave the same draft available for verification.
export async function withTimeout<T>(request: Promise<T>): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([request, new Promise<never>((_, reject) => {
      timeout = setTimeout(() => reject(new Error("timeout")), 20000);
    })]);
  } finally {
    clearTimeout(timeout);
  }
}

export function createExamSession(paper: SessionPaper, mode: ExamMode, recover: Recovery) {
  const { scope: { ownerKey, paperVersion }, examSetId, durationMinutes } = paper;
  const key = `toeic:draft:v2:${ownerKey}:${mode}:${examSetId}`;
  const legacyKey = `toeic:pending-exam:${mode}:${examSetId}`;
  const maxMs = durationMinutes * 60000;

  function save(draft: Draft, retake = false) {
    try {
      const raw = sessionStorage.getItem(key);
      if (draft.version !== paperVersion) return false;
      if (!retake && raw !== null) {
        const current = parseStored(raw);
        if (!current || "completed" in current ||
          current.token !== draft.token || current.version !== draft.version) return false;
      }
      const json = JSON.stringify(draft);
      sessionStorage.setItem(key, json);
      return sessionStorage.getItem(key) === json;
    } catch { return false; }
  }

  function start(retake = false): OpenAttempt {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const draft: Draft = {
      token: Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(""),
      version: paperVersion,
      deadline: Date.now() + maxMs,
      answers: {},
      pending: false,
    };
    return { status: "active", draft, saved: save(draft, retake) };
  }

  function acknowledge(token: string, legacy = false, expectedVersion = paperVersion) {
    try {
      const raw = sessionStorage.getItem(key);
      if (legacy) {
        // Migrate a v1 nonce only after an authorized receipt, never over a scoped attempt.
        if (raw !== null || sessionStorage.getItem(legacyKey) !== token) return false;
      } else {
        const current = raw === null ? null : parseStored(raw);
        if (!current || current.token !== token || current.version !== expectedVersion) return false;
        if ("completed" in current) return true;
      }
      // A single replacement preserves the pending draft if storage rejects the write.
      const marker: Completed = { completed: true, token, version: expectedVersion };
      if (legacy) marker.legacy = true;
      const json = JSON.stringify(marker);
      sessionStorage.setItem(key, json);
      if (sessionStorage.getItem(key) !== json) return false;
      if (legacy && sessionStorage.getItem(legacyKey) === token) sessionStorage.removeItem(legacyKey);
      return true;
    } catch { return false; }
  }

  async function open(inMemory?: Draft): Promise<OpenAttempt> {
    let draft = inMemory;
    let completed: Completed | undefined;
    let legacy: string | null = null;
    if (!draft) {
      try {
        const raw = sessionStorage.getItem(key);
        if (raw !== null) {
          const value = parseStored(raw);
          if (!value) return { status: "corrupt" };
          if ("completed" in value) completed = value;
          else draft = value;
        } else {
          legacy = sessionStorage.getItem(legacyKey);
        }
      } catch {
        // A blocked read is not an empty tab. It may already hold a completed attempt.
        return { status: "unavailable" };
      }
    }
    // v1 stored only an unscoped opaque nonce. Never adopt it for a new submission.
    // The last storage write (marking pending) can fail at quota. Even an older
    // snapshot carries the same nonce, so check it before showing any saved choices.
    const stored = completed ?? draft;
    // Verify a prior submission against its own digest, even after the paper changes.
    const token = stored?.token ?? legacy;
    if (token && /^[0-9a-f]{32}$/.test(token)) {
      try {
        const receipt = await withTimeout(recover({
          examSetId, mode, ownerKey, paperVersion: completed?.legacy ? null : stored?.version ?? null,
          submissionToken: token,
        }));
        if (receipt.status === "completed") {
          if (completed || acknowledge(token, legacy !== null, draft?.version)) return receipt;
          return { ...receipt, storageWarning: true };
        }
        if (receipt.status === "unauthorized") return { status: "unauthorized" };
        // A missing receipt for a known completion is not permission to start again.
        if (completed || receipt.status !== "not-found") return { status: "unavailable" };
      } catch { return { status: "unavailable" }; }
    }
    if (!draft) return start();
    if (draft.version !== paperVersion) return { status: "changed" };
    const options = new Map(paper.questions.map(q => [q.id, q.options.length]));
    if (draft.deadline > Date.now() + maxMs ||
        Object.entries(draft.answers).some(([id, n]) =>
          !Number.isInteger(n) || n < 0 || n >= (options.get(id) ?? 0))) return { status: "corrupt" };
    return { status: "active", draft, saved: !inMemory || save(draft) };
  }

  return { open, save, start, acknowledge };
}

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
  | Extract<AttemptRecovery, { status: "completed" }>;

function parseDraft(json: string): Draft | null {
  try {
    const d = JSON.parse(json);
    if (d && typeof d.token === "string" && /^[0-9a-f]{32}$/.test(d.token) &&
      typeof d.version === "string" && /^[0-9a-f]{64}$/.test(d.version) &&
      Number.isSafeInteger(d.deadline) && d.deadline > 0 &&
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
      if (!retake && raw !== null && parseDraft(raw)?.token !== draft.token) return false;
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

  function acknowledge(token: string, legacy = false) {
    try {
      const k = legacy ? legacyKey : key;
      const raw = sessionStorage.getItem(k);
      if (raw && (legacy ? raw : parseDraft(raw)?.token) === token) sessionStorage.removeItem(k);
      return sessionStorage.getItem(k) === null;
    } catch { return false; }
  }

  async function open(inMemory?: Draft): Promise<OpenAttempt> {
    let draft = inMemory;
    let legacy: string | null = null;
    if (!draft) {
      try {
        const raw = sessionStorage.getItem(key);
        if (raw !== null) {
          const value = parseDraft(raw);
          if (!value) return { status: "corrupt" };
          draft = value;
        } else {
          legacy = sessionStorage.getItem(legacyKey);
        }
      } catch {
        return start();
      }
    }
    // v1 stored only an unscoped opaque nonce. Never adopt it for a new submission.
    // The last storage write (marking pending) can fail at quota. Even an older
    // snapshot carries the same nonce, so check it before showing any saved choices.
    const token = draft?.token ?? legacy;
    if (token && /^[0-9a-f]{32}$/.test(token)) {
      try {
        const receipt = await withTimeout(recover({
          examSetId, mode, ownerKey, paperVersion: draft?.version ?? null, submissionToken: token,
        }));
        if (receipt.status === "completed") {
          acknowledge(token, !draft);
          return receipt;
        }
        if (receipt.status === "unauthorized") return { status: "unauthorized" };
        if (receipt.status !== "not-found") return { status: "unavailable" };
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

"use client";

import { hasStudyProgress, parseIntactProgress, type LearnProgressStore } from "./learn-progress-schema";

export const LEARN_PROGRESS_STORAGE_KEY = "toeic_learn_progress_v1";
export const LEARN_PROGRESS_CHANGE_EVENT = "toeic:learn-progress-changed";

// Deliberately one origin-wide lock: legacy import touches the unscoped key
// AND a user's key, and restoring also touches that user's recovery copy.
export const LEARN_PROGRESS_WRITE_LOCK = LEARN_PROGRESS_STORAGE_KEY + ":write";

export function learnProgressStorageKey(userId: string | null): string {
  return LEARN_PROGRESS_STORAGE_KEY + (userId ? ":user:" + userId : ":guest");
}

export type ProgressRead =
  | { ok: true; raw: string | null; snapshot: LearnProgressStore }
  | { ok: false; reason: "unavailable" | "invalid" };

export type ProgressWriteResult =
  | { ok: true }
  | { ok: false; reason: "unavailable" | "invalid" | "conflict" | "failed"; raw?: string | null }
  | { ok: false; reason: "unconfirmed"; verify: () => Promise<ProgressWriteResult> };

const success = { ok: true } as const;
const conflict = { ok: false, reason: "conflict" } as const;
const unavailable = { ok: false, reason: "unavailable" } as const;
const invalid = { ok: false, reason: "invalid" } as const;

export function inspectScopedProgress(scope: string): ProgressRead {
  try {
    const raw = window.localStorage.getItem(scope);
    if (raw === null) return { ok: true, raw, snapshot: {} };
    const snapshot = parseIntactProgress(raw);
    return snapshot ? { ok: true, raw, snapshot } : invalid;
  } catch {
    return unavailable;
  }
}

export function readRecovery(scope: string) {
  const backup = inspectScopedProgress(scope + ":recovery");
  return backup.ok && hasStudyProgress(backup.snapshot) ? backup : null;
}

// Only synchronous local work under the lock, never a fetch. All participating
// tabs must use this protocol. Old tabs and direct storage writes cannot be
// locked, so keep the precondition checks too. Never silently write unlocked.
async function exclusive(work: () => ProgressWriteResult): Promise<ProgressWriteResult> {
  let completed: ProgressWriteResult | undefined;
  try {
    const locks = window.navigator?.locks;
    if (!locks?.request) return unavailable;
    await locks.request(LEARN_PROGRESS_WRITE_LOCK, { mode: "exclusive" }, () => {
      completed = work();
    });
  } catch {
    // A lock service error after a completed callback must not invite replay.
    return completed ?? unavailable;
  }
  return completed ?? unavailable;
}

function notify() {
  try {
    window.dispatchEvent(new Event(LEARN_PROGRESS_CHANGE_EVENT));
  } catch {
    // A listener failure is not a storage failure.
  }
}

// An ambiguous write must never be reapplied (e.g. incrementing a review twice).
// Verify only the exact value; even a failure to acquire the lock during
// verification must leave this operation uncertain, not retryable.
function unconfirmed(matches: () => boolean): ProgressWriteResult {
  return {
    ok: false,
    reason: "unconfirmed",
    async verify() {
      const result = await exclusive(() => matches() ? success : conflict);
      if (!result.ok) return unconfirmed(matches);
      notify();
      return success;
    },
  };
}

// Private: invoke only inside exclusive(). A storage key is replaced with one
// setItem call. The pre/post checks alone do NOT provide compare-and-swap.
function commit(key: string, expected: string | null, data: string): ProgressWriteResult {
  try {
    if (window.localStorage.getItem(key) !== expected) return conflict;
  } catch {
    return unavailable;
  }
  if (data === expected) return success;
  try {
    window.localStorage.setItem(key, data);
  } catch {
    try {
      if (window.localStorage.getItem(key) === expected) {
        return { ok: false, reason: "failed", raw: expected };
      }
    } catch {
      // Unable to confirm the old value. Do not offer to repeat this write.
    }
    return unconfirmed(() => window.localStorage.getItem(key) === data);
  }
  try {
    if (window.localStorage.getItem(key) === data) return success;
  } catch {
    // setItem returned, but read-back was denied.
  }
  return unconfirmed(() => window.localStorage.getItem(key) === data);
}

export function updateScopedProgress(
  scope: string,
  update: (store: LearnProgressStore) => LearnProgressStore,
  expectedRaw?: string | null,
): Promise<ProgressWriteResult> {
  return exclusive(() => {
    const current = inspectScopedProgress(scope);
    if (!current.ok) return current;
    if (expectedRaw !== undefined && current.raw !== expectedRaw) return conflict;
    const next = update(current.snapshot);
    if (next === current.snapshot) return success;
    const data = JSON.stringify(next);
    if (!parseIntactProgress(data)) return invalid;
    const result = commit(scope, current.raw, data);
    if (result.ok) notify();
    return result;
  });
}

// Save the checkpoint before replacing the main snapshot. An unavailable,
// corrupt or unconfirmed checkpoint blocks the replacement.
function checkpoint(scope: string, snapshot: LearnProgressStore, previous: string | null) {
  if (!hasStudyProgress(snapshot)) return success;
  const data = JSON.stringify(snapshot);
  if (!parseIntactProgress(data)) return invalid;
  return commit(scope + ":recovery", previous, data);
}

export function keepRecovery(
  scope: string,
  snapshot: LearnProgressStore,
  expectedRaw: string | null,
  canCommit?: () => boolean,
): Promise<ProgressWriteResult> {
  return exclusive(() => {
    if (canCommit && !canCommit()) return conflict;
    const current = inspectScopedProgress(scope);
    if (!current.ok) return current;
    if (current.raw !== expectedRaw) return conflict;
    const previous = inspectScopedProgress(scope + ":recovery");
    if (!previous.ok) return previous;
    return checkpoint(scope, snapshot, previous.raw);
  });
}

export function replaceScopedProgress(
  scope: string,
  expected: string | null,
  next: LearnProgressStore,
  expectedRecoveryRaw?: string,
  canCommit?: () => boolean,
): Promise<ProgressWriteResult> {
  return exclusive(() => {
    if (canCommit && !canCommit()) return conflict;
    const current = inspectScopedProgress(scope);
    if (!current.ok) return current;
    if (current.raw !== expected) return conflict;
    const data = JSON.stringify(next);
    const validated = parseIntactProgress(data);
    if (!validated || !hasStudyProgress(validated)) return invalid;
    const previous = inspectScopedProgress(scope + ":recovery");
    if (!previous.ok) return previous;
    if (expectedRecoveryRaw !== undefined && previous.raw !== expectedRecoveryRaw) return conflict;
    if (current.raw === data) return success;
    const backup = checkpoint(scope, current.snapshot, previous.raw);
    if (!backup.ok) {
      // Even if the checkpoint can later be verified, replacement has not run.
      return backup.reason === "unconfirmed" ? unavailable : backup;
    }
    const result = commit(scope, expected, data);
    if (result.ok) notify();
    else if (result.reason !== "unconfirmed" && previous.raw !== null && hasStudyProgress(current.snapshot)) {
      // A known failure must not consume the only undo copy.
      commit(scope + ":recovery", JSON.stringify(current.snapshot), previous.raw);
    }
    return result;
  });
}

export function importLegacyProgress(scope: string, canCommit?: () => boolean): Promise<ProgressWriteResult> {
  return exclusive(() => {
    if (canCommit && !canCommit()) return conflict;
    if (!scope.startsWith(LEARN_PROGRESS_STORAGE_KEY + ":user:")) return invalid;
    const target = inspectScopedProgress(scope);
    const previous = inspectScopedProgress(LEARN_PROGRESS_STORAGE_KEY);
    if (!target.ok) return target;
    if (!previous.ok) return previous;
    if (Object.keys(target.snapshot).length || !Object.keys(previous.snapshot).length) return conflict;
    // A page can close between installing the copy and removing the legacy
    // key. Reserve the source first so another account cannot later adopt it.
    const claim = LEARN_PROGRESS_STORAGE_KEY + ":import-owner";
    const owner = window.localStorage.getItem(claim);
    if (owner !== null && owner !== scope) return conflict;
    if (owner === null && !commit(claim, null, scope).ok) return unavailable;
    const data = JSON.stringify(previous.snapshot);
    const result = commit(scope, target.raw, data);
    if (!result.ok && result.reason !== "unconfirmed") {
      if (owner === null) window.localStorage.removeItem(claim);
      return result;
    }
    // Never remove the source without a verified copy. If cleanup fails, do
    // not treat the import as an uncommitted write or silently try again.
    if (result.ok) {
      try {
        if (window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY) === previous.raw) {
          window.localStorage.removeItem(LEARN_PROGRESS_STORAGE_KEY);
          if (window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY) === null) {
            window.localStorage.removeItem(claim);
            notify();
            return success;
          }
        }
      } catch {
        // Both copies may still exist.
      }
    }
    return unconfirmed(() =>
      window.localStorage.getItem(scope) === data &&
      window.localStorage.getItem(LEARN_PROGRESS_STORAGE_KEY) === null
    );
  });
}

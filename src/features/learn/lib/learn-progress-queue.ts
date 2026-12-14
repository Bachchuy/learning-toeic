"use client";

import type { LearnProgressStore } from "./learn-progress-schema";
import { parseLearnProgressStore } from "./learn-progress-schema";
import { inspectScopedProgress, updateScopedProgress, type ProgressWriteResult } from "./learn-progress-writes";

type Mutation = (store: LearnProgressStore) => LearnProgressStore;
type Failure = Exclude<ProgressWriteResult, {ok: true}>;
type Operation = {
  id: number;
  apply: Mutation;
  positionFor?: string;
  verify?: () => Promise<ProgressWriteResult>;
};
export type ProgressDraft = {
  preview: LearnProgressStore;
  saving: boolean;
  reason?: Failure["reason"];
};
type Queue = {
  operations: Operation[];
  draft: ProgressDraft;
  expected?: string | null;
  observed?: string | null;
};

// This module lives for one tab, not one React page. Never move a draft to
// another account or feed the UI's lossy recovery snapshot into persistence.
const queues = new Map<string, Queue>();
const listeners = new Set<() => void>();
let sequence = 0;

export function subscribeProgressDraft(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function getProgressDraft(scope: string): ProgressDraft | null {
  return queues.get(scope)?.draft ?? null;
}
function warnBeforeLeaving(event: BeforeUnloadEvent) {
  event.preventDefault();
  event.returnValue = true;
}
function notify() {
  for (const listener of listeners) listener();
}

export function queueProgress(scope: string, apply: Mutation, positionFor?: string) {
  let queue = queues.get(scope);
  if (!queue) {
    const source = inspectScopedProgress(scope);
    // A damaged copy can be displayed, never used as the base for a write.
    let preview: LearnProgressStore = {};
    if (source.ok) preview = source.snapshot;
    else if (source.reason === "invalid") {
      try { preview = parseLearnProgressStore(window.localStorage.getItem(scope) ?? "{}"); }
      catch { /* Permission changed between reads. Keep the new work in RAM. */ }
    }
    queue = {operations: [], draft: {preview, saving: false}, observed: source.ok ? source.raw : undefined};
    if (!queues.size) window.addEventListener("beforeunload", warnBeforeLeaving);
    queues.set(scope, queue);
  }

  const operations = queue.operations;
  // Never coalesce an in-flight or uncertain operation; only successive
  // navigation steps from the same topic need the last position.
  if (positionFor && operations.length > 1 && operations.at(-1)?.positionFor === positionFor) {
    operations.pop();
  }
  operations.push({id: ++sequence, apply, positionFor});
  queue.draft = {...queue.draft, preview: apply(queue.draft.preview)};
  if (queue.draft.reason || queue.draft.saving) notify();
  else void retryProgress(scope);
}

export async function retryProgress(scope: string) {
  const queue = queues.get(scope);
  if (!queue || queue.draft.saving) return;
  queue.draft = {...queue.draft, saving: true};
  notify();
  while (queue.operations.length) {
    const op = queue.operations[0];
    // Only verify after an inconclusive read-back. Reapplying a review could
    // increment attempts twice, even if the resulting due date did not change.
    const result = op.verify
      ? await op.verify()
      : await updateScopedProgress(scope, op.apply, queue.expected);
    if (queues.get(scope) !== queue || queue.operations[0]?.id !== op.id) return;
    if (!result.ok) {
      if (result.reason === "unconfirmed") op.verify = result.verify;
      // A failed setItem has a locked preimage. If access to the lock or
      // storage itself was lost, pin the last known intact copy instead.
      else if (result.reason === "failed" && result.raw !== undefined) queue.expected = result.raw;
      else if (queue.expected === undefined) queue.expected = queue.observed;
      queue.draft = {
        preview: queue.draft.preview,
        saving: false,
        reason: op.verify ? "unconfirmed" : result.reason,
      };
      notify();
      return;
    }
    queue.operations.shift();
    queue.expected = undefined;
    if (queue.operations.length) {
      const current = inspectScopedProgress(scope);
      queue.observed = current.ok ? current.raw : undefined;
    }
  }
  queues.delete(scope);
  if (!queues.size) window.removeEventListener("beforeunload", warnBeforeLeaving);
  notify();
}

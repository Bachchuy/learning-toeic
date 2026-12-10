import type { VocabEntry } from "../types";

export function entriesInNotebook(entries: readonly VocabEntry[], notebookId: string | null | undefined): VocabEntry[] {
  return notebookId ? entries.filter(entry => entry.notebook_id === notebookId) : [];
}

/** A topic name is not a notebook identity. */
export function entriesInTopic(entries: readonly VocabEntry[], notebookId: string | null | undefined, topic: string): VocabEntry[] {
  return entriesInNotebook(entries, notebookId).filter(entry => entry.metadata?.topic?.trim() === topic);
}

export function notebookReviewUrl(notebookId: string, topic?: string): string {
  const params = new URLSearchParams({ notebookId, limit: "15", studyAll: "true" });
  if (topic) params.set("topic", topic);
  return `/review?${params.toString()}`;
}

/** Browser-local study preference, not an authentication credential. */
export const IT_REVIEW_COOKIE = "include_it_vocab_in_fsrs";
export const IT_NOTEBOOK_NAME = "Từ vựng Tiếng Anh IT & Công Nghệ";

/** Match SQL review_topic: trim ASCII whitespace only; missing/non-string => Chung. */
export function normalizeReviewTopic(value:unknown):string {
  return typeof value==="string" ? value.replace(/^[ \t\n\r\f\v]+|[ \t\n\r\f\v]+$/g,"")||"Chung" : "Chung";
}

export function includesItVocab(value: string | undefined): boolean {
  return value === "true";
}

export function reviewScopeSuffix(includeIt: boolean): string {
  return includeIt ? "" : "&excludeDeck=it-vocab";
}

/** PostgREST neq alone filters out NULL notebook ids due to SQL three-valued logic. */
export function excludeNotebookFilter(notebookId: string): string {
  return `notebook_id.is.null,notebook_id.neq.${notebookId}`;
}

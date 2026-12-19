import type { VocabMetadata } from "@/features/vocab/types";

/** Known generated enrichment signatures, not a dictionary or a general synonym validator. */
const GENERIC_SYNONYMS = new Set([
  "factor|element|aspect|component",
  "handle|manage|perform|execute",
  "suitable|standard|proper|effective",
]);
export function hasTemplateEnrichment(metadata?: VocabMetadata): boolean {
  const synonyms = metadata?.synonyms;
  return Array.isArray(synonyms) && synonyms.every(s => typeof s === "string") && GENERIC_SYNONYMS.has(synonyms.map(s => s.trim().toLowerCase()).join("|"));
}

export function meaningfulExplanation(value?: string): string | undefined {
  const text = value?.trim();
  if (!text || /^(Thuật ngữ (?:chuyên môn|CNTT)|Danh từ mang nghĩa "|Động từ diễn tả hành động "|Tính từ mô tả đặc tính hoặc trạng thái "|Trạng từ chỉ mức độ hoặc cách thức "|Từ đa năng \(Danh từ & Động từ\)|Từ linh hoạt vừa là danh từ vừa là tính từ|Từ đóng vai trò tính từ hoặc trạng từ với nghĩa "|Cụm từ thông dụng mang nghĩa "|Từ vựng mang nghĩa ")/i.test(text)) return undefined;
  if (/thường (?:xuyên )?xuất hiện trong các bài thi TOEIC/i.test(text)) return undefined;
  return text;
}

/** Display-safe projection: never overwrite stored word, meaning, context or FSRS data.
 * Exact template signature gates suppression, including the accompanying generated family.
 * No assertion that remaining fields have been lexicographically verified.
 */
export function learningMetadata(metadata?: VocabMetadata): VocabMetadata | undefined {
  if (!metadata) return undefined;
  const result = { ...metadata, detailed_explanation: meaningfulExplanation(metadata.detailed_explanation) };
  if (!hasTemplateEnrichment(metadata)) return result;
  return { ...result, word_family: undefined, synonyms: undefined, collocations: undefined, usage_note: undefined };
}

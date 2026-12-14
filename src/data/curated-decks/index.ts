import { createHash } from "node:crypto";
import type { WordFamilyMember } from "@/features/vocab/types";
import { normalizeLemma } from "../../core/vocab";

export interface CuratedVocabItem {
  word: string;
  part_of_speech: string;
  meaning: string;
  phonetic: string;
  explanation: string;
  example: string;
  example_translation: string;
  image_url?: string;
  audio_url?: string;
  topic: string;
  word_families?: WordFamilyMember[];
  collocations?: string[];
  synonyms?: string[];
  usage_note?: string;
}

export interface CuratedDeckMeta {
  id: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  description: string;
  totalCards: number;
  badge: string;
  badgeType: "primary" | "pro" | "accent";
  color: string;
  icon: "book" | "sparkles" | "award" | "code";
  items: CuratedVocabItem[];
}

export interface CuratedDeckSummary {
  id: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  description: string;
  totalCards: number;
  badge: string;
  badgeType: "primary" | "pro" | "accent";
  color: string;
  icon: "book" | "sparkles" | "award" | "code";
  topics: string[];
  topicCounts: Record<string, number>;
}

// Keep all legacy IDs blocked. The candidate source tree omits the original files.
// Do not import them here, even behind a flag: a bundler can retain the payload.
const heldIds = new Set([
  "essential-600",
  "ets-vocab",
  "common-idioms",
  "it-vocab",
]);

export interface DeckApproval {
  status: "APPROVED";
  evidenceRef: string;
  reviewer: string;
  mediaEvidenceRef?: string;
  sha256: string;
  deck: CuratedDeckMeta;
}

// Only explicitly reviewed releases may be added. No environment/CLI bypass.
const releases: readonly DeckApproval[] = [];

export function approvedCatalog(
  entries: readonly DeckApproval[]
): readonly CuratedDeckMeta[] {
  const seen = new Set<string>();
  const decks: CuratedDeckMeta[] = [];
  for (const {
    status,
    evidenceRef,
    reviewer,
    mediaEvidenceRef,
    sha256,
    deck,
  } of entries) {
    const lemmas = deck.items.map((item) => normalizeLemma(item.word));
    const hasMedia = deck.items.some(
      (item) => item.image_url || item.audio_url
    );
    if (
      status !== "APPROVED" ||
      !evidenceRef?.trim() ||
      !reviewer?.trim() ||
      !/^[a-z0-9-]+$/.test(deck.id) ||
      heldIds.has(deck.id) ||
      seen.has(deck.id) ||
      (hasMedia && !mediaEvidenceRef?.trim()) ||
      !deck.items.length ||
      deck.totalCards !== deck.items.length ||
      lemmas.some((lemma) => !lemma) ||
      new Set(lemmas).size !== lemmas.length ||
      createHash("sha256").update(JSON.stringify(deck)).digest("hex") !== sha256
    ) {
      throw new Error("Invalid or unapproved curated release");
    }
    seen.add(deck.id);
    decks.push(deck);
  }
  return Object.freeze(decks);
}

const CURATED_DECKS = approvedCatalog(releases);

export function getCuratedDeckById(id: string): CuratedDeckMeta | undefined {
  return CURATED_DECKS.find((d) => d.id === id);
}

/**
 * Trả về metadata gọn nhẹ của các bộ thẻ (loại bỏ mảng items ~2.2MB)
 * để truyền an toàn qua RSC payload xuống client.
 */
export function getCuratedDeckSummaries(): CuratedDeckSummary[] {
  return CURATED_DECKS.map(summarizeDeck);
}

export function summarizeDeck({
  items,
  ...meta
}: CuratedDeckMeta): CuratedDeckSummary {
  const topicCounts: Record<string, number> = Object.create(null);
  const topics: string[] = [];

  for (const item of items) {
    const topic = item.topic?.trim();
    if (!topic) continue;
    if (!(topic in topicCounts)) {
      topics.push(topic);
      topicCounts[topic] = 1;
    } else {
      topicCounts[topic] += 1;
    }
  }

  return {
    ...meta,
    topics,
    topicCounts: { ...topicCounts },
  };
}

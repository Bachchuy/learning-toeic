import type { VocabMetadata } from "@/features/vocab/types";

// Read-time projection only. Never use the learner's word, notebook title or topic
// as proof of a managed source. Historical imports had no explicit deck ID.
function isLegacyMedia(value: unknown, type: "audio" | "image"): boolean {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    if (url.hostname !== "audio.tflat.vn") return false;
    return type === "audio"
      ? url.pathname.startsWith("/audio/")
      : /^\/data\/(cache|images_example)\//.test(url.pathname);
  } catch {
    return false;
  }
}

export function sanitizeCuratedMetadata(metadata: VocabMetadata): VocabMetadata {
  const legacyAudio = isLegacyMedia(metadata.audio_url, "audio");
  const legacyImage = isLegacyMedia(metadata.image_url, "image");
  // Both the bulk importer and the old offline seed wrote this same media pair.
  const imported = legacyAudio && legacyImage;
  if (metadata.is_essential_600 !== true && !imported) return metadata;

  // These fields could be copied by a headword-only lookup, even for a different
  // sense. Do not infer corrections or substitute a new example. Entries, learner
  // context and review history live outside this metadata and remain untouched.
  const visible = { ...metadata };
  delete visible.is_essential_600;
  delete visible.word_family;
  delete visible.collocations;
  delete visible.synonyms;
  delete visible.usage_note;
  delete visible.toeic_example;
  delete visible.toeic_example_translation;
  if (imported) delete visible.detailed_explanation;
  if (legacyAudio) delete visible.audio_url;
  if (legacyImage) delete visible.image_url;
  return visible;
}

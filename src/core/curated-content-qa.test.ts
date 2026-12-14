import { describe, expect, it } from "vitest";
import type { CuratedVocabItem, VocabMetadata } from "@/features/vocab/types";
import { sanitizeCuratedMetadata } from "./curated-content-qa";

// Locally authored, inert test data only. No request or real deck content.
const entries: CuratedVocabItem[] = ["cache", "images_example"].map((path, i) => ({
  word: "sample",
  part_of_speech: i ? "verb" : "noun",
  phonetic: "",
  topic: "Kiểm thử",
  audio_url: "https://audio.tflat.vn/audio/fictional-fixture.mp3",
  image_url: "https://audio.tflat.vn/data/" + path + "/fictional-fixture.jpg",
  meaning: "Nghĩa mẫu",
  explanation: "Mô tả giả lập",
  word_families: [{word:"fixture-only", pos:"adj.", meaning_vi:"Giả lập"}],
  synonyms: ["fixture-synonym"],
  collocations: ["fixture-phrase"],
  usage_note: "Ghi chú giả lập",
  example: "This is a test-only sentence.",
  example_translation: "Câu này chỉ dùng để kiểm thử.",
}));

function imported(item: CuratedVocabItem): VocabMetadata {
  return {
    audio_url: item.audio_url,
    image_url: item.image_url,
    topic: item.topic,
    detailed_explanation: item.explanation,
    word_family: item.word_families,
    synonyms: item.synonyms,
    collocations: item.collocations,
    usage_note: item.usage_note,
  };
}

describe("HOLD metadata projection", () => {
  it("does not send stale metadata or source media from a legacy import", () => {
    const row = entries[0];
    const original = Object.freeze(imported(row));
    const before = structuredClone(original);
    const clean = sanitizeCuratedMetadata(original);
    expect(clean).toEqual({ topic: row.topic });
    expect(sanitizeCuratedMetadata(clean)).toBe(clean);
    expect(original).toEqual(before);
  });

  it("covers both legacy media path formats without reading actual snapshots", () => {
    expect(entries).toHaveLength(2);
    const misses = entries.filter((entry) => {
      const clean = sanitizeCuratedMetadata(imported(entry));
      return clean.word_family || clean.collocations || clean.synonyms ||
        clean.usage_note || clean.audio_url || clean.image_url || clean.detailed_explanation;
    });
    expect(misses.map((item) => item.word)).toEqual([]);
  });

  it("withholds an ambiguous headword-only gloss, not the learner's own audio or notes", () => {
    const senses = entries.filter((entry) => entry.word === "sample");
    expect(new Set(senses.map((item) => item.part_of_speech)).size).toBeGreaterThan(1);
    const personal = {
      audio_url: "https://example.org/own-recording.mp3",
      detailed_explanation: "Động từ chỉ sự biểu đạt",
      topic: "Lớp tối",
      phonetic: "user-ipa",
    };
    const stale = {
      ...personal,
      is_essential_600: true,
      word_family: senses[1].word_families,
      toeic_example: senses[1].example,
      toeic_example_translation: senses[1].example_translation,
    };
    expect(sanitizeCuratedMetadata(stale)).toEqual(personal);
  });

  it("does not classify an ordinary entry by its topic, a lone URL or an unrelated host", () => {
    for (const audio_url of [undefined, "local.mp3", "https://audio.tflat.vn.example.org/audio/u.mp3"]) {
      const custom = {
        topic: "600 Essential Words",
        word_family: [{ word: "uniform", pos: "adj.", meaning_vi: "đồng đều" }],
        usage_note: "Ghi chú cá nhân",
        image_url: "https://audio.tflat.vn/data/cache/images/u.jpg",
        audio_url,
      };
      expect(sanitizeCuratedMetadata(custom)).toBe(custom);
    }
    const customAudio = { audio_url: "https://audio.tflat.vn/audio/u.mp3" };
    expect(sanitizeCuratedMetadata(customAudio)).toBe(customAudio);
  });
});

import { describe, expect, it } from "vitest";
import { hasTemplateEnrichment, learningMetadata, meaningfulExplanation } from "./vocab-content-quality";
import { resolvePhonetic } from "./phonetic";
import { CURATED_DECKS } from "@/data/curated-decks";

describe("V02 content quality gate", () => {
  it("suppresses only identified template bundles while retaining original meaning context and metadata", () => {
    const source = { synonyms: ["factor", "element", "aspect", "component"], word_family: [{ pos: "adjective", word: "hotelal", meaning_vi: "thuộc khách sạn" }], collocations: ["book hotel"], usage_note: "generic", toeic_example: "We booked a hotel.", toeic_example_translation: "Chúng tôi đã đặt khách sạn.", topic: "Hotels", phonetic: "/həʊˈtel/" };
    const result = learningMetadata(source);
    expect(hasTemplateEnrichment(source)).toBe(true);
    for (const field of ["synonyms", "word_family", "collocations", "usage_note"] as const) expect(result?.[field]).toBeUndefined();
    expect(result?.toeic_example).toBe(source.toeic_example);
    expect(result?.toeic_example_translation).toBe(source.toeic_example_translation);
    expect(result?.phonetic).toBe(source.phonetic);
    expect(source.word_family[0].word).toBe("hotelal");
  });
  it("retains non-template enrichment without labeling it verified", () => {
    const source = { synonyms: ["occupied", "engaged"], collocations: ["busy with work"], detailed_explanation: "having a lot to do" };
    expect(learningMetadata(source)).toEqual(source);
    expect(learningMetadata(undefined)).toBeUndefined();
  });
  it("omits generated filler rather than manufacturing a definition", () => {
    expect(meaningfulExplanation('Danh từ mang nghĩa "khách sạn", thường làm chủ ngữ hoặc tân ngữ trong thư từ và hợp đồng thương mại.')).toBeUndefined();
    expect(meaningfulExplanation("Thuật ngữ CNTT & Lập trình")).toBeUndefined();
    expect(meaningfulExplanation("A place where guests stay overnight.")).toBe("A place where guests stay overnight.");
  });
  it("does not render partial phrase transcriptions as IPA", () => {
    expect(resolvePhonetic("hotel xyzunlisted")).toBe("");
    expect(resolvePhonetic("xyzunlisted")).toBe("");
    expect(resolvePhonetic("hotel xyzunlisted", "/həʊˈtel test/")).not.toBe("");
  });
  it("preserves deck row counts, quarantines known templates and retains three corrected records", () => {
    expect(CURATED_DECKS.reduce((n,d)=>n+d.items.length,0)).toBe(3233);
    const items=CURATED_DECKS.find(d=>d.id==="essential-600")!.items;
    const quarantined=items.filter(x=>hasTemplateEnrichment({synonyms:x.synonyms}));
    expect(quarantined.length).toBeLessThanOrEqual(545);
    const byWord=(word:string)=>items.find(x=>x.word===word)!;
    expect(byWord("busy").collocations).toContain("busy preparing a report");
    expect(byWord("ascertain").synonyms).toContain("determine");
    expect(byWord("hotel").word_families?.map(x=>x.word)).toEqual(["hotel","hotelier"]);
  });
});

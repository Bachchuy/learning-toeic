import { describe, expect, it } from "vitest";
import type { VocabEntry } from "../types";
import { entriesInNotebook, entriesInTopic, notebookReviewUrl } from "./notebook-scope";

function fixture(id: string, notebook_id: string | null, topic: string): VocabEntry {
  return { id, user_id:"test", word:id, lemma:id, meaning:id, context_sentence:"", source_question_id:null, created_at:"", notebook_id, metadata:{topic} };
}
const entries = [fixture("a","A","Contracts"),fixture("b","B","Contracts"),fixture("c",null,"Contracts"),fixture("d","A","Marketing")];

describe("Notebook scope", () => {
  it("never mixes identically named topics across notebooks", () => {
    expect(entriesInTopic(entries,"A","Contracts").map(e=>e.id)).toEqual(["a"]);
  });
  it("does not treat a missing notebook as global scope", () => {
    expect(entriesInNotebook(entries,undefined)).toEqual([]);
    expect(entriesInTopic(entries,null,"Contracts")).toEqual([]);
  });
  it("retains all words of the selected notebook", () => {
    expect(entriesInNotebook(entries,"A").map(e=>e.id)).toEqual(["a","d"]);
  });
  it("includes notebook and topic in the review URL", () => {
    const url = new URL(notebookReviewUrl("A","R&D / Công nghệ"),"https://example.test");
    expect(url.searchParams.get("notebookId")).toBe("A");
    expect(url.searchParams.get("topic")).toBe("R&D / Công nghệ");
    expect(url.searchParams.get("limit")).toBe("15");
    expect(url.searchParams.get("studyAll")).toBe("true");
  });
});

import { createHash } from "node:crypto";
import { mkdtempSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  isExamAnswerNeedsRefinement,
  isPart5ExplanationNeedsRefinement,
  isReadingExplanationNeedsRefinement,
} from "../src/core/explanationQuality";

export type Draft = {
  questionId: string;
  model: string;
  explanation: Record<string, unknown>;
} & (
  | { kind: "practice"; part: 5; tagId: number }
  | { kind: "practice"; part: 6 | 7 }
  | { kind: "exam"; part: number; examSetId: string; answerId: string }
);

export function modeFor(
  args: string[],
  ci: boolean
): "preview" | "generate-local" {
  for (const arg of args) {
    if (
      !/^(--(generate-local|preview|dry-run|require-example)|--(question-id|part|limit|batch-size|cooldown)=.+)$/.test(
        arg
      )
    ) {
      throw new Error("Unsupported option. Publishing is disabled.");
    }
  }
  if (!args.includes("--generate-local")) return "preview";
  if (ci || args.includes("--dry-run") || args.includes("--preview")) {
    throw new Error("Generation is not available in CI or preview mode.");
  }
  return "generate-local";
}

export function localReadOnlyFetch(base: string): typeof fetch {
  if (!/^http:\/\/127\.0\.0\.1:(54321|56421)$/.test(base)) {
    throw new Error("Only a dedicated loopback Supabase instance is allowed.");
  }
  return async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (
      url.origin !== base ||
      request.method !== "GET" ||
      !/^\/rest\/v1\/(questions|passages|question_answers|exam_sets|exam_set_answers)$/.test(
        url.pathname
      )
    ) {
      throw new Error("Only local read-only queries are allowed.");
    }
    return fetch(request, { redirect: "error" });
  };
}

export function checkDraft(draft: Draft, requireExample: boolean) {
  if (
    !draft.questionId ||
    !draft.model ||
    !Number.isInteger(draft.part) ||
    draft.part < 1 ||
    draft.part > 7
  ) {
    throw new Error("Incomplete proposal metadata.");
  }
  if (draft.kind === "exam") {
    if (
      !draft.examSetId ||
      !draft.answerId ||
      draft.explanation.part !== draft.part ||
      isExamAnswerNeedsRefinement({
        part: draft.part,
        explanation: JSON.stringify(draft.explanation),
      })
    ) {
      throw new Error("Invalid exam explanation.");
    }
  } else if (draft.part === 5) {
    if (
      !Number.isInteger(draft.tagId) ||
      draft.tagId < 1 ||
      draft.tagId > 16 ||
      isPart5ExplanationNeedsRefinement(draft.explanation, { requireExample })
    ) {
      throw new Error("Invalid Part 5 explanation or tag.");
    }
  } else if (
    ![6, 7].includes(draft.part) ||
    isReadingExplanationNeedsRefinement(draft.explanation)
  ) {
    throw new Error("Invalid reading explanation.");
  }
}

export function reviewBatch(drafts: Draft[], requireExample: boolean) {
  if (!drafts.length)
    throw new Error("Refusing an incomplete or empty review batch.");
  const seen = new Set<string>();
  for (const draft of drafts) {
    checkDraft(draft, requireExample);
    const key =
      draft.kind === "exam"
        ? "exam:" + draft.answerId
        : "practice:" + draft.questionId;
    if (seen.has(key)) throw new Error("Duplicate proposal.");
    seen.add(key);
  }
  return {
    version: 1,
    status: "awaiting-owner-review",
    sha256: createHash("sha256").update(JSON.stringify(drafts)).digest("hex"),
    drafts,
  };
}

export function saveReview(batch: ReturnType<typeof reviewBatch>) {
  // A private directory and atomic rename keep incomplete output out of the review queue.
  const dir = mkdtempSync(join(tmpdir(), "toeic-review-"));
  const output = join(dir, "proposals.json");
  const temp = join(dir, "pending.tmp");
  writeFileSync(temp, JSON.stringify(batch, null, 2), {
    flag: "wx",
    mode: 0o600,
  });
  renameSync(temp, output);
  return output;
}

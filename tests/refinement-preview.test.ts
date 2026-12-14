import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkDraft,
  localReadOnlyFetch,
  modeFor,
  reviewBatch,
  type Draft,
} from "../scripts/refinement-preview";

const p5: Draft = {
  kind: "practice",
  questionId: "q1",
  part: 5,
  tagId: 1,
  model: "fixture",
  explanation: {
    rule_vi: "Mốc yesterday buộc người viết dùng thì quá khứ đơn.",
    why_correct_vi: "Động từ sent kể một việc đã hoàn thành vào hôm qua.",
    full_translation_vi: "Hôm qua đội đã gửi báo cáo.",
    tip_vi: "Tìm trạng từ chỉ thời gian trước khi chia động từ.",
    options_analysis: {
      A: "Send không kể lại hành động xảy ra hôm qua.",
      B: "Sends diễn tả việc hiện tại với chủ ngữ số ít.",
      C: "Sent chỉ việc gửi đã xong vào hôm qua.",
      D: "Sending cần có thêm trợ động từ đi kèm.",
    },
  },
};
const mockExam: Draft = {
  kind: "exam",
  part: 2,
  questionId: "q2",
  examSetId: "e1",
  answerId: "a2",
  model: "fixture",
  explanation: {
    part: 2,
    question_type_vi: "Hỏi thời gian",
    strategy_vi: "Nghe từ When để nhận biết cách trả lời.",
    why_correct_vi: "Đáp án nêu thời điểm cụ thể là sáng mai.",
    translation_vi: "Khi nào cuộc họp bắt đầu?",
    tip_vi: "Loại câu trả lời chỉ địa điểm.",
    options_analysis: {
      A: "Sáng mai là thời điểm phù hợp.",
      B: "Phòng họp là địa điểm, không chỉ thời gian.",
      C: "Giám đốc trả lời cho câu hỏi về người.",
    },
  },
};

afterEach(() => vi.unstubAllGlobals());

describe("offline explanation review", () => {
  it("only allows local generation by explicit request outside CI", () => {
    expect(modeFor([], false)).toBe("preview");
    expect(modeFor(["--dry-run"], false)).toBe("preview");
    expect(modeFor(["--generate-local"], false)).toBe("generate-local");
    expect(() => modeFor(["--preview", "--generate-local"], false)).toThrow();
    expect(() => modeFor(["--generate-local"], true)).toThrow();
    expect(() => modeFor(["--apply"], false)).toThrow();
  });

  it("does not inject credentials or enable writes in a scheduled job", () => {
    const workflow = readFileSync(
      ".github/workflows/refine-explanations.yml",
      "utf8"
    );
    expect(workflow).toContain("scripts/refine-explanations-ai.ts --preview");
    expect(workflow).not.toMatch(
      /secrets\.|vars\.|--generate-local|GEMINI_API_KEY|SUPABASE_|\.env\.local/
    );
    const script = readFileSync("scripts/refine-explanations-ai.ts", "utf8");
    expect(script).not.toMatch(
      /\.(insert|update|upsert|delete|rpc)\s*\(|\.env\.local/
    );
  });

  it("executes the real default CLI without keys, even if legacy dry-run is off", () => {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/refine-explanations-ai.ts"],
      {
        encoding: "utf8",
        env: {
          NODE_ENV: "test",
          CI: "true",
          DRY_RUN: "0",
          PATH: process.env.PATH,
          SYSTEMROOT: process.env.SYSTEMROOT,
        },
        timeout: 10000,
      }
    );
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("PREVIEW:");
  }, 15000);

  it("rejects remote origins, redirects, non-GETs and non-table reads", async () => {
    const base = "http://127.0.0.1:54321";
    const get = localReadOnlyFetch(base);
    const mock = vi.fn().mockResolvedValue(new Response("[]"));
    vi.stubGlobal("fetch", mock);
    expect(() => localReadOnlyFetch("https://db.example.invalid")).toThrow();
    await expect(
      get("https://db.example.invalid/rest/v1/questions")
    ).rejects.toThrow();
    await expect(
      get(base + "/rest/v1/questions", { method: "PATCH" })
    ).rejects.toThrow();
    await expect(get(base + "/rest/v1/rpc/submit")).rejects.toThrow();
    expect(mock).not.toHaveBeenCalled();
    await get(base + "/rest/v1/questions?select=id");
    expect(mock).toHaveBeenCalledWith(expect.any(Request), {
      redirect: "error",
    });
  });

  it("rejects a whole batch if one explanation, tag, or required example fails", () => {
    const weak: Draft = {
      ...p5,
      questionId: "q3",
      explanation: { ...p5.explanation, tip_vi: "Sai" },
    };
    expect(() => reviewBatch([p5, weak], false)).toThrow();
    expect(() => checkDraft({ ...p5, tagId: 17 }, false)).toThrow();
    expect(() => checkDraft(p5, true)).toThrow();
    expect(() => reviewBatch([p5, p5], false)).toThrow();
    expect(() => reviewBatch([], false)).toThrow();
  });

  it("requires evidence for reading and the proper number of exam choices", () => {
    const reading: Draft = { ...p5, part: 6 };
    expect(() => checkDraft(reading, false)).toThrow();
    const complete = {
      ...reading,
      explanation: { ...reading.explanation, key_clue: "yesterday" },
    };
    expect(() => checkDraft(complete, false)).not.toThrow();
    expect(() => checkDraft(mockExam, false)).not.toThrow();
    expect(() =>
      checkDraft(
        {
          ...mockExam,
          part: 3,
          explanation: { ...mockExam.explanation, part: 3 },
        },
        false
      )
    ).toThrow();
  });

  it("binds the digest to the exact pending proposals, including tag changes", () => {
    const batch = reviewBatch([p5, mockExam], false);
    expect(batch.status).toBe("awaiting-owner-review");
    expect(batch.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(reviewBatch([{ ...p5, tagId: 2 }, mockExam], false).sha256).not.toBe(
      batch.sha256
    );
  });
});

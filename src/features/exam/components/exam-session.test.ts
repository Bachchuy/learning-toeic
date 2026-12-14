import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "@playwright/test";
import { bundleBrowserHarness, launchTestChromium } from "../../../../tests/helpers/chromium-react-harness";
import type { AttemptLookup, AttemptRecovery, SubmitExamPayload } from "../types";

let browser: Browser, script: string;
const receipt = { status: "completed", attemptId: "id", rawScore: 0, scaledScore: 5, seconds: 67 } as const;

beforeAll(async () => {
  script = await bundleBrowserHarness(`
    import { StrictMode } from "react";
    import { createRoot } from "react-dom/client";
    import { ExamSession } from "./src/features/exam/components/exam-session";
    const paper = {
      examSetId: "paper", durationMinutes: 1, questions: [{ id: "q", options: ["A", "B"] }],
      scope: { ownerKey: "a".repeat(64), paperVersion: "b".repeat(64) },
    };
    createRoot(document.getElementById("root")).render(<StrictMode>
      <ExamSession paper={paper} mode={location.pathname.slice(1)} submit={window.submitExam}
        recover={window.recoverExam} result={() => <p>OK</p>}>
        {ui => <>
          <output id="time">{ui.timeLeft}</output>
          <output id="answer">{ui.userAnswers.q ?? "empty"}</output>
          <button id="answerA" onClick={() => ui.handleSelectOption("q", 0)}>A</button>
          <button id="answerB" onClick={() => ui.handleSelectOption("q", 1)}>B</button>
          <button id="submit" onClick={ui.handleSubmitExam}>Send</button>
          <p id="error">{ui.submitError}</p>
          {ui.storageWarning && <p>draft unavailable</p>}
        </>}
      </ExamSession>
    </StrictMode>);
  `, [{ name: "test-link", setup(build) {
    build.onResolve({ filter: /^next\/link$/ }, () => ({ path: "link", namespace: "mock" }));
    build.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
      contents: "export default function Link() {return null}",
    }));
  }}]);
  browser = await launchTestChromium();
}, 30000);
afterAll(async () => { await browser?.close(); });

async function launch(page: Page, mode: string) {
  let state: AttemptRecovery = { status: "not-found" };
  const lookups: AttemptLookup[] = [], submissions: SubmitExamPayload[] = [];
  await page.clock.install();
  await page.route("**/*", route => route.fulfill({ contentType: "text/html", body: '<div id="root"></div>' }));
  await page.exposeFunction("submitExam", (input: SubmitExamPayload) => {
    submissions.push(input);
    throw new Error("response lost");
  });
  await page.exposeFunction("recoverExam", (input: AttemptLookup) => { lookups.push(input); return state; });
  await page.goto("https://offline.test/" + mode);
  await page.addScriptTag({ content: script });
  await page.locator("#time").waitFor();
  return {
    submissions, lookups,
    reload: async (value: AttemptRecovery) => {
      state = value;
      await page.reload();
      await page.addScriptTag({ content: script });
    },
  };
}

describe.each(["reading", "listening"])("%s recovery after a real reload", mode => {
  it("reads the original receipt when the server committed and never submits twice", async () => {
    const page = await browser.newPage();
    try {
      const test = await launch(page, mode);
      await page.locator("#answerA").click();
      await page.locator("#submit").click();
      await page.getByRole("alert").waitFor();
      await test.reload({ status: "unavailable" });
      await page.getByText(/Chưa xác định được/).waitFor();
      expect(await page.locator("#submit").count()).toBe(0);
      await test.reload(receipt);
      await page.getByRole("heading", { name: "Đã tìm thấy kết quả đã lưu" }).waitFor();
      expect(await page.locator("body").textContent()).toContain("Đúng 0 câu · 67 giây");
      expect(test.submissions).toHaveLength(1);
      expect(test.lookups.at(-1)).toMatchObject({ mode, submissionToken: test.submissions[0].submissionToken });
      expect(await page.evaluate(() => sessionStorage.length)).toBe(0);
    } finally { await page.close(); }
  }, 30000);

  it("resumes an uncommitted draft without extending the clock and retries the same nonce", async () => {
    const page = await browser.newPage();
    try {
      const test = await launch(page, mode);
      await page.locator("#answerA").click();
      await page.clock.fastForward(20000);
      await page.locator("#submit").click();
      await page.getByRole("alert").waitFor();
      await test.reload({ status: "not-found" });
      await page.locator("#answer").waitFor();
      expect(await page.locator("#answer").textContent()).toBe("0");
      expect(Number(await page.locator("#time").textContent())).toBeLessThanOrEqual(40);
      await page.clock.fastForward(45000);
      await page.locator("#answerB").click();
      expect(await page.locator("#answer").textContent()).toBe("0");
      await page.locator("#submit").click();
      await page.getByRole("alert").waitFor();
      expect(test.submissions).toHaveLength(2);
      expect(test.submissions[1]).toMatchObject({
        submissionToken: test.submissions[0].submissionToken, userAnswers: { q: 0 }, timeSpentSeconds: 60,
      });
    } finally { await page.close(); }
  }, 30000);

  it("auto-submits exactly once when the original deadline elapses after restoring", async () => {
    const page = await browser.newPage();
    try {
      const test = await launch(page, mode);
      await page.locator("#answerB").click();
      await page.clock.fastForward(30000);
      await test.reload({ status: "not-found" });
      await page.locator("#answer").waitFor();
      await page.clock.fastForward(32000);
      await page.getByRole("alert").waitFor({ timeout: 3000 });
      expect(test.submissions).toHaveLength(1);
      expect(test.submissions[0]).toMatchObject({ userAnswers: { q: 1 }, timeSpentSeconds: 60 });
      await test.reload(receipt);
      await page.getByRole("heading").waitFor();
      expect(test.submissions).toHaveLength(1);
    } finally { await page.close(); }
  }, 30000);
});

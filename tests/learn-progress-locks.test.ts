import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { Browser, Page } from "@playwright/test";
import { bundleBrowserHarness, launchTestChromium } from "./helpers/chromium-react-harness";
import { LEARN_PROGRESS_STORAGE_KEY, learnProgressStorageKey } from "@/features/learn/lib/learn-progress-writes";

type Harness = typeof window & {
  hold(): Promise<void>;
  release(): void;
  record(id: string): Promise<{ ok: boolean }>;
  restore(): Promise<{ ok: boolean; reason?: string }>;
  importOld(account: string): Promise<{ ok: boolean; reason?: string }>;
};

// Two actual pages in the same context (not two separate storage partitions).
// HTTPS and all requests are mocked locally. Use Chromium's real LockManager.
describe("Learn progress across tabs", () => {
  let browser: Browser;
  let script: string;
  beforeAll(async () => {
    script = await bundleBrowserHarness(`
      import {
        LEARN_PROGRESS_WRITE_LOCK, learnProgressStorageKey, updateScopedProgress,
        importLegacyProgress, replaceScopedProgress,
      } from "@/features/learn/lib/learn-progress-writes";
      import { applyExerciseResultToStore } from "@/features/learn/lib/learn-progress-storage";
      const key = learnProgressStorageKey("a");
      window.hold = () => new Promise(ready => {
        navigator.locks.request(LEARN_PROGRESS_WRITE_LOCK, () => new Promise(release => {
          window.release = release;
          ready();
        }));
      });
      window.record = id => updateScopedProgress(key, current =>
        applyExerciseResultToStore(current, "tenses", id, { isCorrect: true, selectedIndex: 1 }));
      window.restore = () => replaceScopedProgress(key, null, {
        tenses: { recallMode: true, solved: { cloud: { isCorrect: true, selectedIndex: 0 } } },
      });
      window.importOld = user => importLegacyProgress(learnProgressStorageKey(user));
    `);
    browser = await launchTestChromium();
  }, 30000);
  afterAll(async () => { await browser?.close(); });

  async function inTwoTabs(test: (a: Page, b: Page) => Promise<void>) {
    const context = await browser.newContext();
    try {
      const url = "https://learn-progress.test/";
      await context.route("**/*", route => route.fulfill({ contentType: "text/html", body: "<main></main>" }));
      const pages = await Promise.all([context.newPage(), context.newPage()]);
      await Promise.all(pages.map(async page => {
        await page.goto(url);
        await page.addScriptTag({ content: script });
      }));
      await test(pages[0], pages[1]);
    } finally {
      await context.close();
    }
  }

  it("serializes read-modify-write and rejects a restore queued with stale data", async () => {
    await inTwoTabs(async (a, b) => {
      const key = learnProgressStorageKey("a");
      const pending = () => a.evaluate(async () => (await navigator.locks.query()).pending?.length);
      await a.evaluate(() => (window as Harness).hold());
      const first = a.evaluate(() => (window as Harness).record("first"));
      const second = b.evaluate(() => (window as Harness).record("second"));
      await expect.poll(pending).toBe(2);
      const stale = b.evaluate(() => (window as Harness).restore());
      await expect.poll(pending).toBe(3);
      expect(await b.evaluate(k => localStorage.getItem(k), key)).toBeNull();
      await a.evaluate(() => (window as Harness).release());
      expect(await Promise.all([first, second, stale])).toEqual([
        { ok: true }, { ok: true }, { ok: false, reason: "conflict" },
      ]);
      const writes = await Promise.all([a, b].map((page, index) =>
        page.evaluate(i => Promise.all(
          Array.from({ length: 12 }, (_, id) => (window as Harness).record(i + ":" + id))
        ), index)
      ));
      expect(writes.flat().every(w => w.ok)).toBe(true);
      await b.reload();
      const solved = await b.evaluate(k => JSON.parse(localStorage.getItem(k)!).tenses.solved, key);
      expect(Object.keys(solved)).toHaveLength(26);
      expect(solved).toHaveProperty("first");
      expect(solved).toHaveProperty("second");
      expect(solved).not.toHaveProperty("cloud");
    });
  }, 20000);

  it("allows only one account to adopt a legacy snapshot", async () => {
    await inTwoTabs(async (a, b) => {
      const legacy = JSON.stringify({ tenses: { solved: {}, recallMode: true } });
      await a.evaluate(([key, data]) => localStorage.setItem(key, data), [LEARN_PROGRESS_STORAGE_KEY, legacy]);
      const claims = await Promise.all([
        a.evaluate(() => (window as Harness).importOld("a")),
        b.evaluate(() => (window as Harness).importOld("b")),
      ]);
      expect(claims.filter(result => result.ok)).toHaveLength(1);
      expect(claims.find(result => !result.ok)?.reason).toBe("conflict");
      const copies = await a.evaluate(keys => keys.map(key => localStorage.getItem(key)), [
        LEARN_PROGRESS_STORAGE_KEY, learnProgressStorageKey("a"),
        learnProgressStorageKey("b"), learnProgressStorageKey(null),
      ]);
      expect(copies).toEqual([null, claims[0].ok ? legacy : null, claims[1].ok ? legacy : null, null]);
    });
  }, 20000);
});

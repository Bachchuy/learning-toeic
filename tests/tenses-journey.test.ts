import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { Browser } from "@playwright/test";
import type { Plugin } from "esbuild";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import { Scanner } from "@tailwindcss/oxide";
import {
  bundleBrowserHarness,
  launchTestChromium,
} from "./helpers/chromium-react-harness";
import { captureQaEnabled } from "./helpers/qa-capture";
import {
  getGrammarLessonByCode,
  buildLessonMicroModules,
} from "@/core/grammarLessons";
import { buildStudyScreens } from "@/features/learn/lib/lesson-flow";

const require = createRequire(import.meta.url);
const lesson = getGrammarLessonByCode("tenses")!;
const parts = buildLessonMicroModules(lesson);
const shim: Plugin = {
  name: "focused-study-link",
  setup(b) {
    b.onResolve({ filter: /^next\/link$/ }, () => ({
      path: "link",
      namespace: "focused-study",
    }));
    b.onLoad({ filter: /.*/, namespace: "focused-study" }, () => ({
      loader: "tsx",
      resolveDir: process.cwd(),
      contents:
        "export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}",
    }));
  },
};

describe("Tenses guided screens and reference", () => {
  let browser: Browser, css: string, script: string;
  beforeAll(async () => {
    const scanner = new Scanner({
      sources: [
        { base: path.resolve("src"), pattern: "**/*.{ts,tsx}", negated: false },
      ],
    });
    const compiled = await tailwindcss.compile(
      fs.readFileSync("src/app/globals.css", "utf8"),
      {
        loadStylesheet: async (id) => {
          const f = require.resolve(
            id === "tailwindcss" ? "tailwindcss/index.css" : id
          );
          return {
            path: f,
            base: path.dirname(f),
            content: fs.readFileSync(f, "utf8"),
          };
        },
      }
    );
    css = compiled.build(scanner.scan());
    script = await bundleBrowserHarness(
      `import {createRoot} from "react-dom/client";import {useState} from "react";
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {getRoadmapContextByTag} from "@/core/roadmap";
import {collectLessonHighlightsMap} from "@/core/lessonHighlights";
import {LearnIndexView} from "@/features/learn/components/learn-index-view";
import {LessonDetailView} from "@/features/learn/components/lesson-detail-view";
function App(){const [tag,setTag]=useState("index");const lesson=getGrammarLessonByCode(tag);return <><label htmlFor="test-route">Test route</label><select id="test-route" value={tag} onChange={e=>setTag(e.target.value)}><option value="index">index</option>{getGrammarLessonSummaries().map(l=><option key={l.tagCode}>{l.tagCode}</option>)}</select><main className="mx-auto max-w-5xl px-3">{lesson?<LessonDetailView key={tag} lesson={lesson} modules={buildLessonMicroModules(lesson)} roadmapContext={getRoadmapContextByTag(tag)} highlightsBySentence={collectLessonHighlightsMap(lesson)}/>:<LearnIndexView lessons={getGrammarLessonSummaries()}/>}</main></>}
createRoot(document.getElementById("root")!).render(<App/>);`,
      [shim]
    );
    browser = await launchTestChromium();
  }, 45000);
  afterAll(async () => {
    await browser?.close();
  }, 30000);
  it.each([360, 768, 1280])(
    "renders and operates the five modules at %dpx",
    async (width) => {
      const ctx = await browser.newContext({
        viewport: { width, height: width === 360 ? 740 : 800 },
        reducedMotion: "reduce",
      });
      try {
        const p = await ctx.newPage(),
          errors: string[] = [];
        p.on("pageerror", (e) => errors.push(e.message));
        await p.route("http://focused-study.test/", (route) =>
          route.fulfill({
            contentType: "text/html",
            body: '<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>',
          })
        );
        await p.goto("http://focused-study.test/");
        await p.addStyleTag({ content: css });
        await p.addScriptTag({ content: script });
        const route = p.getByLabel("Test route");
        await route.waitFor();
        const noOverflow = async () =>
          expect(
            await p.evaluate(
              () =>
                document.documentElement.scrollWidth <=
                document.documentElement.clientWidth
            )
          ).toBe(true);
        const output = path.resolve("docs/qa/tenses-review");
        const capture = async (name: string) => {
          if (!process.env.TENSE_SCREENSHOTS || !captureQaEnabled()) return;
          fs.mkdirSync(output, { recursive: true });
          await p.evaluate(() => window.scrollTo(0, 0));
          await p.screenshot({
            path: path.join(output, `${name}-${width}.jpg`),
            type: "jpeg",
            quality: 76,
          });
        };
        const audit = async (name: string) => {
          const a = await new AxeBuilder({ page: p })
            .include("main")
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
            .analyze();
          expect(
            a.violations.map((v) => ({
              id: v.id,
              nodes: v.nodes.map((n) => n.target),
            })),
            `${name} at ${width}px`
          ).toEqual([]);
        };

        p.setDefaultTimeout(6500);
        await route.selectOption("tenses");
        await p
          .locator("label[for=test-route],#test-route")
          .evaluateAll((els) =>
            els.forEach((el) => ((el as HTMLElement).style.display = "none"))
          );
        const guided = p.locator("[data-guided-study]");
        const region = guided.getByRole("region", {
          name: "Nội dung đoạn học",
        });
        const go = async (part: number, id: string) => {
          await p.evaluate(
            (url) => {
              history.replaceState(null, "", url);
              window.dispatchEvent(new PopStateEvent("popstate"));
            },
            "/?part=" + part + "&step=" + id
          );
        };
        await region.waitFor();
        await p.evaluate(async () => {
          await document.fonts.ready;
          await new Promise<void>((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done()))
          );
          window.scrollTo(0, 0);
        });
        await p.waitForFunction(() => {
          const footer = document.querySelector("[data-guided-study] footer");
          return (
            footer && footer.getBoundingClientRect().bottom <= innerHeight + 1
          );
        });
        await capture("after-entry");
        expect(
          await p.evaluate(
            () => matchMedia("(prefers-reduced-motion: reduce)").matches
          )
        ).toBe(true);
        for (const m of parts) {
          const screens = buildStudyScreens(lesson, m, m.index === 4);
          if (width === 1280)
            console.log(
              "Tenses census",
              m.partNumber,
              screens.length,
              screens.filter((s) => s.kind === "tutor").length,
              m.exercises.length
            );
          for (const screen of screens) {
            await go(m.partNumber, screen.id);
            await region
              .getByRole("heading", {
                name: screen.title,
                level: 2,
                exact: true,
              })
              .first()
              .waitFor();
            const dimensions = await region.evaluate((el) => [
              el.scrollWidth - el.clientWidth,
              el.textContent?.includes("�"),
              Math.max(
                0,
                el
                  .closest("article")!
                  .querySelector("footer")!
                  .getBoundingClientRect().bottom -
                  innerHeight -
                  1
              ),
            ]);
            expect(dimensions, screen.id).toEqual([0, false, 0]);
            if (
              [
                "pres_perf_cont_vs_pres_perf-intro",
                "sequence-4",
                "trap-2",
                "duration",
                "future_cont_vs_future_perf-intro",
              ].includes(screen.id)
            ) {
              await capture("after-" + screen.id);
              await audit(screen.id);
            }
            if (screen.id === "duration") {
              await region
                .getByRole("button", { name: "Từ lúc nào?" })
                .press("Enter");
              expect(await region.locator("mark").innerText()).toBe(
                "since 8 a.m."
              );
            }
            if (screen.id === "present_continuous-notes") {
              await region.getByRole("button", { name: "Đổi nghĩa" }).click();
              for (const word of ["think", "have", "be"]) {
                await region
                  .getByRole("button", { name: word, exact: true })
                  .press("Space");
                expect(await region.locator("p[lang=en]").count()).toBe(2);
              }
            }
            if (screen.kind === "content" && screen.contrast) {
              const box = region.locator("[data-contrast]");
              const first = await box.locator("p[lang=en]").last().innerText();
              await box.getByRole("button").nth(1).press("Enter");
              expect(
                await box.locator("p[lang=en]").last().innerText()
              ).not.toBe(first);
              expect(await box.locator("mark").count()).toBeGreaterThan(0);
              if (screen.contrast.id === "future_cont_vs_future_perf")
                await capture("after-future-result");
              for (const alias of screen.legacyIds ?? []) {
                await go(m.partNumber, alias);
                expect(await box.getAttribute("data-contrast")).toBe(
                  screen.contrast.id
                );
              }
            }
            if (
              screen.kind === "content" &&
              screen.sequenceIndex !== undefined
            ) {
              const block = region.locator("[data-sequence]");
              const labels = block
                .getByRole("group", { name: "Chọn ví dụ" })
                .getByRole("button");
              for (let i = 0; i < Math.max(1, await labels.count()); i++) {
                if (await labels.count()) await labels.nth(i).press("Enter");
                expect(
                  await block.locator("[data-time-relation]").count()
                ).toBe(1);
                expect(await block.locator("mark").count()).toBeGreaterThan(0);
              }
            }
            if (screen.kind === "content" && screen.id.endsWith("-form")) {
              const table = region.locator("[data-tense-form-matrix]");
              expect(await table.locator("tbody tr").count()).toBe(3);
              for (const form of ["negative", "question"]) {
                await go(m.partNumber, screen.id.replace("-form", "-" + form));
                await table
                  .locator(
                    '[data-matrix-form="' +
                      form +
                      '"] button[aria-pressed=true]'
                  )
                  .waitFor();
                expect(
                  await region
                    .locator("summary")
                    .filter({ hasText: "Hình dung trên trục" })
                    .count()
                ).toBe(0);
              }
              await go(m.partNumber, screen.id);
              const kinds = region
                .getByRole("group", { name: "Loại động từ" })
                .getByRole("button");
              for (let k = 0; k < Math.max(1, await kinds.count()); k++) {
                if (await kinds.count()) await kinds.nth(k).press("Enter");
                const subjects = region
                  .getByRole("group", { name: "Chọn chủ ngữ minh họa" })
                  .getByRole("button");
                for (let j = 0; j < Math.max(1, await subjects.count()); j++) {
                  if (await subjects.count())
                    await subjects.nth(j).press("Enter");
                  const seen = new Set();
                  for (const button of await table.getByRole("button").all()) {
                    await button.press("Space");
                    const demo = region.locator(
                      "[data-present-example],[data-matrix-example]"
                    );
                    seen.add(await demo.locator("p[lang=en]").innerText());
                    expect(await demo.locator("mark").count()).toBeGreaterThan(
                      0
                    );
                    expect(await demo.locator(".italic").innerText()).toMatch(
                      /[À-ỹ]/
                    );
                    expect(
                      await table.locator("button[aria-pressed=true]").count()
                    ).toBe(1);
                    await noOverflow();
                  }
                  expect(seen.size).toBe(3);
                }
              }
            }
            if (screen.kind === "tutor") {
              const q = screen.question,
                sentence = region.locator("[data-tutor-sentence]");
              const options = region
                .getByRole("group", { name: "Câu trả lời của bạn" })
                .getByRole("button");
              await options.nth((q.correct + 1) % 3).press("Space");
              await region
                .locator("[data-result=retry][role=status]")
                .waitFor();
              expect(await sentence.locator("mark").count()).toBe(0);
              await region
                .getByRole("button", { name: "Gợi ý" })
                .press("Enter");
              expect(await region.innerText()).toContain(q.hint);
              await options.nth(q.correct).press("Enter");
              await region
                .locator("[data-result=correct][role=status]")
                .waitFor();
              expect(await sentence.innerText()).not.toContain("___");
              expect(await sentence.locator("mark").count()).toBe(
                q.solutionRoles?.length ?? 0
              );
              if (screen.id === "tutor-context-future") await audit(screen.id);
            }
            if (screen.kind === "exercise") {
              const ex = screen.exercise;
              const answer = async (ok: boolean) => {
                if (ex.kind === "fill_blank") {
                  const input = region.getByRole("textbox");
                  expect(await input.inputValue()).toBe("");
                  await input.fill(
                    ok ? ex.acceptedAnswers.at(-1)! : "try again"
                  );
                  await input.press("Enter");
                } else {
                  await region
                    .getByRole("group", { name: /Lựa chọn cho câu/ })
                    .getByRole("button")
                    .nth(ok ? ex.correctIndex : (ex.correctIndex + 1) % 4)
                    .press("Space");
                  await region
                    .getByRole("button", { name: "Kiểm tra đáp án" })
                    .press("Enter");
                }
                await region.getByRole("button", { name: "Làm lại" }).waitFor();
              };
              await answer(false);
              expect(await region.locator("mark").count()).toBe(0);
              expect(await region.innerText()).not.toContain("Đáp án chuẩn");
              await region
                .getByRole("button", { name: "Làm lại" })
                .press("Enter");
              await answer(true);
              expect(
                await region.locator("[data-tense-solution] mark").count(),
                screen.id
              ).toBeGreaterThan(0);
              expect(await region.innerText()).not.toContain("_______");
              if (ex.id === "tenses-ex-x3") await audit("completed fill");
            }
            await noOverflow();
          }
        }
        await p.evaluate(() => {
          history.replaceState(null, "", "/?part=4&view=reference");
          window.dispatchEvent(new PopStateEvent("popstate"));
        });
        await p.locator("[data-sequence]").first().waitFor();
        await noOverflow();
        expect(errors).toEqual([]);
      } finally {
        await ctx.close();
      }
    },
    180000
  );
});

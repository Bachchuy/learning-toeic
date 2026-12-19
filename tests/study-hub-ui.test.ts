import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "@playwright/test";
import type { Plugin } from "esbuild";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import { Scanner } from "@tailwindcss/oxide";
import { bundleBrowserHarness, launchTestChromium } from "./helpers/chromium-react-harness";

const require = createRequire(import.meta.url);

const shim: Plugin = {
  name: "study-hub-harness",
  setup(builder) {
    builder.onResolve({ filter: /^next\/(link|image|navigation)$/ }, ({ path: id }) => ({
      path: id,
      namespace: "study-hub",
    }));
    builder.onResolve({ filter: /^\.\.\/actions$/ }, ({ importer }) =>
      importer.includes("feedback-modal") ? { path: "feedback-action", namespace: "study-hub" } : undefined,
    );
    builder.onLoad({ filter: /.*/, namespace: "study-hub" }, ({ path: id }) => ({
      loader: "tsx",
      resolveDir: process.cwd(),
      contents:
        id === "next/link"
          ? 'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}'
          : id === "next/image"
            ? 'export default function Image({priority,...props}:{priority?:boolean;[key:string]:unknown}){return <img {...props}/>}'
            : id === "next/navigation"
              ? 'export function usePathname(){return window.location.pathname}'
              : 'export async function submitFeedbackAction(){return {success:false,message:"offline fixture"}}',
    }));
  },
};

describe("Study hub and grouped navigation", () => {
  let browser: Browser;
  let css: string;
  let script: string;

  beforeAll(async () => {
    const scanner = new Scanner({
      sources: [{ base: path.resolve("src"), pattern: "**/*.{ts,tsx}", negated: false }],
    });
    const compiled = await tailwindcss.compile(fs.readFileSync("src/app/globals.css", "utf8"), {
      loadStylesheet: async (id) => {
        const file = require.resolve(id === "tailwindcss" ? "tailwindcss/index.css" : id);
        return { path: file, base: path.dirname(file), content: fs.readFileSync(file, "utf8") };
      },
    });
    css = compiled.build(scanner.scan());
    script = await bundleBrowserHarness(
      `import {createRoot} from "react-dom/client";
       import {AppNav} from "./src/components/layout/app-nav";
       import {StudyHub} from "./src/features/study/components/study-hub";
       const root=createRoot(document.getElementById("root")!);
       window.mount=(route)=>{history.replaceState(null,"",route);root.render(<AppNav><StudyHub/></AppNav>)};
       window.mount("/study");`,
      [shim],
    );
    browser = await launchTestChromium();
  }, 45000);

  afterAll(async () => {
    await browser?.close();
  }, 30000);

  it.each([360, 768, 1280])("groups learning destinations accessibly at %dpx", async (width) => {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    try {
      const page = await context.newPage();
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route("http://study.test/", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: '<html lang="vi"><head><title>Học TOEIC</title></head><body><div id="root"></div></body></html>',
        }),
      );
      await page.route("http://study.test/brand/**", (route) =>
        route.fulfill({
          contentType: "image/png",
          body: fs.readFileSync(path.join("public", new URL(route.request().url()).pathname)),
        }),
      );
      await page.goto("http://study.test/");
      await page.addStyleTag({ content: css });
      await page.addScriptTag({ content: script });

      const mountType = await page.evaluate(() => typeof (window as unknown as { mount?: unknown }).mount);
      if (mountType !== "function") throw new Error(`Study harness failed to mount (page errors: ${errors.join("; ")})`);
      const navName = width < 1024 ? "Điều hướng di động" : "Các khu học tập";
      const nav = page.getByRole("navigation", { name: navName });
      await nav.waitFor();
      expect(await nav.getByRole("link").count()).toBe(4);
      for (const [name, href] of [
        ["Hôm nay", "/"],
        ["Học", "/study"],
        ["Từ vựng", "/vocab"],
        ["Tiến độ", "/stats"],
      ]) {
        expect(await nav.getByRole("link", { name, exact: true }).getAttribute("href")).toBe(href);
      }
      expect(await nav.locator('[aria-current="page"]').count()).toBe(1);

      const account = width < 1024
        ? page.locator("header").getByRole("link", { name: /Hồ sơ/ })
        : page.getByRole("link", { name: "Hồ sơ", exact: true });
      expect(await account.getAttribute("href")).toBe("/profile");

      await page.getByRole("heading", { name: "Học TOEIC theo mục tiêu" }).waitFor();
      expect(await page.getByRole("link", { name: /Bắt đầu luyện Reading/ }).getAttribute("href")).toBe("/practice/new");
      expect(await page.getByRole("link", { name: "Học ngữ pháp" }).getAttribute("href")).toBe("/learn");
      expect(await page.getByRole("link", { name: "Luyện nghe" }).getAttribute("href")).toBe("/listening");
      expect(await page.getByRole("link", { name: "Thi thử TOEIC" }).getAttribute("href")).toBe("/exam");
      expect(await page.locator("#main-content .learning-button-primary").count()).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

      const axe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);

      for (const [route, activeName] of [
        ["/learn", "Học"],
        ["/practice/new?topic=part5", "Học"],
        ["/reading/fixture", "Học"],
        ["/listening", "Học"],
        ["/exam", "Học"],
        ["/vocab?tab=explore", "Từ vựng"],
        ["/stats?period=14d", "Tiến độ"],
      ]) {
        await page.evaluate((nextRoute) => {
          (window as unknown as { mount: (route: string) => void }).mount(nextRoute);
        }, route);
        expect(await nav.locator('[aria-current="page"]').count()).toBe(1);
        expect(await nav.getByRole("link", { name: activeName, exact: true }).getAttribute("aria-current")).toBe("page");
      }
      await page.evaluate(() => {
        (window as unknown as { mount: (route: string) => void }).mount("/profile?section=data");
      });
      expect(await account.getAttribute("aria-current")).toBe("page");
      await page.evaluate(() => {
        (window as unknown as { mount: (route: string) => void }).mount("/profile-other");
      });
      expect(await account.getAttribute("aria-current")).toBeNull();

      await page.getByRole("link", { name: "Hôm nay", exact: true }).focus();
      expect(await page.evaluate(() => (document.activeElement as HTMLAnchorElement | null)?.getAttribute("href"))).toBe("/");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  }, 90000);

  it("hides global navigation on focused study routes", async () => {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.route("http://study.test/", (route) =>
        route.fulfill({ contentType: "text/html", body: '<html lang="vi"><body><div id="root"></div></body></html>' }),
      );
      await page.goto("http://study.test/");
      await page.addScriptTag({ content: script });
      await page.evaluate(() => {
        (window as unknown as { mount: (route: string) => void }).mount("/practice/session-1");
      });
      expect(await page.getByRole("navigation").count()).toBe(0);
    } finally {
      await context.close();
    }
  });
});

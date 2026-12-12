/**
 * Offline curriculum preview. Run from the project root with tsx scripts/preview-tenses.ts.
 * Only public teaching examples and local exercises are bundled. No .env, API, auth or database.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { build } from "esbuild";
import { Scanner } from "@tailwindcss/oxide";
import { compile } from "tailwindcss";
import {
  buildLessonMicroModules,
  getGrammarLessonByCode,
} from "../src/core/grammarLessons";
import { collectLessonHighlightsMap } from "../src/core/lessonHighlights";
import { getRoadmapContextByTag } from "../src/core/roadmap";

async function preview() {
  const resolve = createRequire(path.resolve("package.json")).resolve;
  const lesson = getGrammarLessonByCode("tenses");
  if (!lesson) throw Error("Missing Tenses lesson");
  const props = {
    lesson,
    modules: buildLessonMicroModules(lesson),
    roadmapContext: getRoadmapContextByTag("tenses"),
    highlightsBySentence: collectLessonHighlightsMap(lesson),
  };
  const scanner = new Scanner({
    sources: [
      { base: path.resolve("src"), pattern: "**/*.{ts,tsx}", negated: false },
    ],
  });
  const sheet = await compile(readFileSync("src/app/globals.css", "utf8"), {
    loadStylesheet: async (id) => {
      const f = resolve(id === "tailwindcss" ? "tailwindcss/index.css" : id);
      return {
        path: f,
        base: path.dirname(f),
        content: readFileSync(f, "utf8"),
      };
    },
  });
  const compiled = await build({
    stdin: {
      contents: `
      import {createRoot} from "react-dom/client";
      import {LessonDetailView} from "@/features/learn/components/lesson-detail-view";
      createRoot(document.getElementById("root")!).render(<LessonDetailView {...${JSON.stringify(props)}}/>);`,
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    bundle: true,
    write: false,
    minify: true,
    jsx: "automatic",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [
      {
        name: "offline-links",
        setup(b) {
          b.onResolve({ filter: /^next\/link$/ }, () => ({
            path: "link",
            namespace: "offline",
          }));
          b.onLoad({ filter: /.*/, namespace: "offline" }, () => ({
            loader: "tsx",
            resolveDir: process.cwd(),
            contents:
              "export default function Link({children,...rest}){return <a {...rest}>{children}</a>}",
          }));
        },
      },
    ],
  });
  const files = new Map<string, [string, string | Uint8Array]>();
  let fonts = "";
  for (const face of ["be-vietnam-pro", "jetbrains-mono"]) {
    for (const weight of face === "jetbrains-mono"
      ? [400, 500, 600]
      : [400, 500, 600, 700]) {
      for (const subset of face === "jetbrains-mono"
        ? ["latin"]
        : ["latin", "latin-ext", "vietnamese"]) {
        const f = resolve(
          "@fontsource/" + face + "/" + subset + "-" + weight + ".css"
        );
        const css = readFileSync(f, "utf8").replace(
          /url\(\.\/files\/([^)]*)\)/g,
          (_, name: string) => {
            const url = "/font/" + name;
            files.set(url, [
              name.endsWith("woff2") ? "font/woff2" : "font/woff",
              readFileSync(path.join(path.dirname(f), "files", name)),
            ]);
            return "url(" + url + ")";
          }
        );
        fonts += css;
      }
    }
  }
  const page =
    '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Thì động từ · Bản xem thử ngoại tuyến</title><link rel="stylesheet" href="/lesson.css"><main id="root" class="mx-auto max-w-5xl px-3"></main><script src="/lesson.js"></script></html>';
  files.set("/learn/tenses", ["text/html; charset=utf-8", page]);
  files.set("/lesson.css", [
    "text/css; charset=utf-8",
    fonts + sheet.build(scanner.scan()),
  ]);
  files.set("/lesson.js", [
    "text/javascript; charset=utf-8",
    compiled.outputFiles[0].contents,
  ]);
  const index =
    '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mục lục</title><link rel="stylesheet" href="/lesson.css"><main class="mx-auto max-w-3xl p-4"><h1 class="text-xl font-bold">Thì động từ</h1><p>Bản xem thử ngoại tuyến chỉ gồm năm học phần dưới đây.</p>' +
    props.modules
      .map(
        (m) =>
          '<p><a class="inline-flex min-h-11 items-center text-primary underline" href="/learn/tenses?part=' +
          m.partNumber +
          '">' +
          m.titleVi +
          "</a></p>"
      )
      .join("") +
    "</main></html>";
  createServer((req, res) => {
    const pathname = (req.url ?? "").split("?")[0];
    const [mime, body] = files.get(pathname) ?? [
      "text/html; charset=utf-8",
      index,
    ];
    res.writeHead(200, {
      "Content-Type": mime,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'; frame-ancestors 'none'",
    });
    res.end(body);
  }).listen(3003, "127.0.0.1", () =>
    console.log("http://127.0.0.1:3003/learn/tenses")
  );
}
void preview();

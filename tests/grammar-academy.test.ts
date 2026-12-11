import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {describe,it,expect,beforeAll,afterAll} from "vitest";
import type {Browser} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import {Scanner} from "@tailwindcss/oxide";
import {bundleBrowserHarness,launchTestChromium} from "./helpers/chromium-react-harness";
import {getGrammarLessonSummaries} from "@/core/grammarLessons";
import {GRAMMAR_SKETCHES,SKETCH_GUIDANCE,WORD_FAMILY_EXAMPLES} from "@/features/learn/components/grammar-sketch";

const require=createRequire(import.meta.url);
describe("Grammar Academy",()=>{
  it("has a distinct orientation example for every curriculum topic",()=>{
    const tags=getGrammarLessonSummaries().map(l=>l.tagCode).sort();
    expect(Object.keys(GRAMMAR_SKETCHES).sort()).toEqual(tags);
    expect(Object.keys(SKETCH_GUIDANCE).sort()).toEqual(tags);
    for(const [tag,s] of Object.entries(GRAMMAR_SKETCHES)){
      const g=SKETCH_GUIDANCE[tag as keyof typeof SKETCH_GUIDANCE];
      expect(g.roles[0]).toHaveLength(s.before.filter(Boolean).length);expect(g.roles[1]).toHaveLength(s.after.filter(Boolean).length);
      expect(g.labels[0]).not.toEqual(g.labels[1]);expect(g.explanations[0]).not.toEqual(g.explanations[1]);expect(g.question).toBeTruthy();expect(g.answer).toBeTruthy();
      expect(s.before.join(" ")).not.toEqual(s.after.join(" "));
      expect(s.note.length).toBeGreaterThan(10);
    }
  });
  it("uses two complete word families and contextual examples, not POS names as alternate words",()=>{
    for(const [i,words] of [GRAMMAR_SKETCHES.word_form.before,GRAMMAR_SKETCHES.word_form.after].entries()){
      expect(words).toHaveLength(4);for(const [j,word] of words.entries())expect(WORD_FAMILY_EXAMPLES[i][j].en).toContain(word);
    }
    expect(GRAMMAR_SKETCHES.word_form.after).toEqual(["beauty","beautify","beautiful","beautifully"]);
  });
  let browser:Browser,css:string,script:string;
  beforeAll(async()=>{
    const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
    const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
    css=compiled.build(scanner.scan());
    script=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {GrammarConceptPreview} from "./src/features/learn/components/grammar-concept-preview";
      import {GRAMMAR_SKETCHES} from "./src/features/learn/components/grammar-sketch";
      createRoot(document.getElementById("root")!).render(<main className="studio-grammar mx-auto grid max-w-5xl gap-4 p-3 md:grid-cols-2">{Object.keys(GRAMMAR_SKETCHES).map(tag=><section key={tag} aria-label={tag} className="min-w-0"><GrammarConceptPreview tagCode={tag}/></section>)}</main>);
    `);browser=await launchTestChromium();
  },30000);
  afterAll(async()=>{await browser?.close()});
  it.each([360,768,1280])("renders and switches all sixteen examples at %dpx",async width=>{
    const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    try{
      const page=await ctx.newPage(),errors:string[]=[],requests:string[]=[];
      page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
      await page.setContent('<html lang="vi"><head><title>Grammar Academy</title></head><body><div id="root"></div></body></html>');
      await page.addStyleTag({content:css});await page.addScriptTag({content:script});
      await page.getByRole("button",{name:/^Đối chiếu:/}).first().waitFor();
      expect(await page.locator("figure").count()).toBe(16);
      expect(await page.getByRole("img").count()).toBe(7);
      for(const [tag,sketch] of Object.entries(GRAMMAR_SKETCHES)){
        const sec=page.getByRole("region",{name:tag,exact:true});
        const guide=SKETCH_GUIDANCE[tag as keyof typeof SKETCH_GUIDANCE];
        const toggle=sec.getByRole("button",{name:"Đối chiếu: "+guide.labels[1],exact:true});
        expect(await sec.locator("[data-sketch-token]").allTextContents()).toEqual(sketch.before.filter(Boolean));
        expect(await sec.locator("[data-sketch-explanation]").innerText()).toBe(guide.explanations[0]);
        await toggle.focus();await toggle.press("Enter");
        expect(await sec.getByRole("button",{name:"Quay lại: "+guide.labels[0],exact:true}).getAttribute("aria-pressed")).toBe("true");
        expect(await sec.locator("[data-sketch-token]").allTextContents()).toEqual(sketch.after.filter(Boolean));
        expect(await sec.locator("[data-sketch-explanation]").innerText()).toBe(guide.explanations[1]);
        const discovery=sec.locator("details").filter({hasText:"Tự giải thích:"});await discovery.locator("summary").click();expect(await discovery.innerText()).toContain(guide.answer);
        await sec.getByRole("button",{name:"Quay lại: "+guide.labels[0],exact:true}).click();expect(await sec.locator("[data-sketch-token]").allTextContents()).toEqual(sketch.before.filter(Boolean));
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      const audit=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
      expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
    }finally{await ctx.close()}
  },30000);
});

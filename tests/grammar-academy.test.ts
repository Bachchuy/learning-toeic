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
import {GRAMMAR_SKETCHES} from "@/features/learn/components/grammar-sketch";

const require=createRequire(import.meta.url);
describe("Grammar Academy",()=>{
  it("has a distinct orientation example for every curriculum topic",()=>{
    const tags=getGrammarLessonSummaries().map(l=>l.tagCode).sort();
    expect(Object.keys(GRAMMAR_SKETCHES).sort()).toEqual(tags);
    for(const s of Object.values(GRAMMAR_SKETCHES)){
      expect(s.before.join(" ")).not.toEqual(s.after.join(" "));
      expect(s.note.length).toBeGreaterThan(10);
    }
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
      await page.getByRole("button",{name:"Thử đổi ví dụ"}).first().waitFor();
      expect(await page.locator("figure").count()).toBe(16);
      expect(await page.getByRole("img").count()).toBe(8);
      for(const [tag,sketch] of Object.entries(GRAMMAR_SKETCHES)){
        const sec=page.getByRole("region",{name:tag,exact:true});
        const toggle=sec.getByRole("button",{name:"Thử đổi ví dụ"});
        await toggle.focus();await toggle.press("Enter");
        expect(await sec.getByRole("button",{name:"Ví dụ ban đầu"}).getAttribute("aria-pressed")).toBe("true");
        for(const word of sketch.after.filter(Boolean))expect(await sec.locator('[lang="en"]').getByText(word,{exact:true}).count()).toBe(1);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      const audit=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
      expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
    }finally{await ctx.close()}
  },30000);
});

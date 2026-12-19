import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {describe,it,expect,beforeAll,afterAll} from "vitest";
import type {Browser} from "@playwright/test";
import type {Plugin} from "esbuild";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import {Scanner} from "@tailwindcss/oxide";
import {bundleBrowserHarness,launchTestChromium} from "./helpers/chromium-react-harness";
import {captureQaEnabled} from "./helpers/qa-capture";
import {getGrammarLessonByCode,buildLessonMicroModules,getGrammarLessonSummaries} from "@/core/grammarLessons";

const require=createRequire(import.meta.url);
const shims:Plugin={name:"visual-lesson-link-shim",setup(b){
  b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"visual-lesson"}));
  b.onLoad({filter:/.*/,namespace:"visual-lesson"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:"export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}"}));
}};
async function buildCss(){
  const scanner=new Scanner({sources:[{base:path.resolve("src/features/learn"),pattern:"**/*.tsx",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{
    loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}
  });
  return compiled.build(scanner.scan());
}
describe("Visual Learning V2 — real curriculum, isolated Chromium",()=>{
  let browser:Browser,script:string,css:string;
  beforeAll(async()=>{
    script=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {getGrammarLessonByCode,buildLessonMicroModules} from "./src/core/grammarLessons";
      import {ModuleTheoryContent} from "./src/features/learn/components/lesson-theory-sections";
      import {RoadmapView} from "./src/features/learn/components/roadmap-view";
      import {buildLearningRoadmap} from "./src/core/roadmap";
      const root=createRoot(document.getElementById("root")!);
      window.mountVisual=(tag,part,focused,recallMode)=>{const lesson=getGrammarLessonByCode(tag)!;const mod=buildLessonMicroModules(lesson)[part];root.render(<main data-learning-area="grammar" className="p-3 sm:p-6" style={{maxWidth:800,margin:"0 auto",fontFamily:"Arial,sans-serif"}}><h1 className="text-2xl font-bold">{lesson.titleVi}</h1><ModuleTheoryContent key={tag+part+String(focused)+String(recallMode)} lesson={lesson} mod={mod} focused={focused} recallMode={recallMode}/></main>)};
      window.mountRoadmap=()=>root.render(<main data-learning-area="grammar" className="p-3" style={{maxWidth:1000,margin:"0 auto",fontFamily:"Arial,sans-serif"}}><h1>Học lý thuyết theo lộ trình</h1><RoadmapView roadmap={buildLearningRoadmap([],650)}/></main>);
    `,[shims]);
    css=await buildCss();browser=await launchTestChromium();
  },30000);
  afterAll(async()=>{await browser?.close();});
  it.each([360,768,1280])("shows one concept, opens all, preserves recall and real examples at %dpx",async width=>{
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    const page=await context.newPage();
    const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
    try{
      await page.setContent('<html lang="vi"><head><title>Visual learning test</title></head><body><div id="root"></div></body></html>');
      await page.addStyleTag({content:css});await page.addScriptTag({content:script});
      await page.evaluate(()=>{(window as unknown as {mountVisual:(t:string,p:number,f:boolean,r:boolean)=>void}).mountVisual("tenses",0,true,true);});
      await page.getByRole("combobox",{name:"Chọn thì",exact:true}).waitFor();
      expect(await page.getByRole("img",{name:/Một cách dùng/}).count()).toBe(1);
      const picker=page.getByRole("combobox",{name:"Chọn thì",exact:true});
      await picker.selectOption("1");
      const example=page.getByRole("region",{name:"Ví dụ minh họa"});
      expect(await example.textContent()).toContain("The barista");
      expect(await example.textContent()).not.toContain("Người pha chế");
      await example.getByRole("button",{name:/Chạm để xem nghĩa/}).click();
      expect(await example.textContent()).toContain("Người pha chế");
      await page.getByText("Bản đồ 12 thì · 3 thời điểm × 4 dạng",{exact:true}).click();
      const atlas=page.locator("details").filter({has:page.getByText("Bản đồ 12 thì · 3 thời điểm × 4 dạng",{exact:true})});
      expect(await atlas.getByText("Tương lai hoàn thành tiếp diễn",{exact:true}).count()).toBe(1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      await atlas.locator("summary").click();
      const dir=captureQaEnabled()?process.env.CAPTURE_VISUAL_LEARNING_DIR:undefined;
      if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,"tense-"+width+".jpg"),type:"jpeg",quality:85,animations:"disabled"});}
      const a11y=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(a11y.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
      await page.getByRole("button",{name:"Xem tất cả khái niệm",exact:true}).click();
      expect(await page.getByRole("img",{name:/Một cách dùng/}).count()).toBe(4);
      await page.evaluate(()=>{(window as unknown as {mountVisual:(t:string,p:number,f:boolean,r:boolean)=>void}).mountVisual("word_form",0,true,false);});
      const wordForm=getGrammarLessonByCode("word_form")!;
      const mod=buildLessonMicroModules(wordForm)[0];
      expect(mod.section?.rules.length).toBeGreaterThan(1);
      await page.getByRole("combobox",{name:"Chọn quy tắc",exact:true}).selectOption("1");
      expect(await page.getByText(mod.section!.rules[1].examples[0].en,{exact:false}).count()).toBeGreaterThan(0);
      await page.getByRole("button",{name:"Xem tất cả khái niệm",exact:true}).click();
      for(const rule of mod.section!.rules)expect(await page.getByText(rule.examples[0].en,{exact:false}).count()).toBeGreaterThan(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      await page.evaluate(()=>{(window as unknown as {mountRoadmap:()=>void}).mountRoadmap();});
      const mapDisclosure=page.locator("details").filter({has:page.getByText("Xem bản đồ hành trình 4 chặng",{exact:true})});
      await mapDisclosure.locator("summary").waitFor();
      expect(await mapDisclosure.getAttribute("open")).toBeNull();
      await mapDisclosure.locator("summary").click();
      const map=page.getByRole("region",{name:"Bản đồ lộ trình"});
      await map.waitFor();
      const stages=map.getByRole("button");
      expect(await stages.count()).toBe(4);
      const reached:string[]=[];
      for(let i=0;i<4;i++){
        const button=stages.nth(i);
        const panelId=await button.getAttribute("aria-controls");
        expect(panelId).toBeTruthy();
        await button.focus();await button.press("Enter");
        expect(await button.getAttribute("aria-expanded")).toBe("true");
        const panel=page.locator("[id="+JSON.stringify(panelId)+"]");
        await panel.waitFor();
        const destinations=await panel.getByRole("link").evaluateAll(links=>links.map(a=>new URL(a.getAttribute("href")??"/", "http://test.local")).filter(u=>u.origin==="http://test.local"&&/^\/learn\/[a-z_]+$/.test(u.pathname)).map(u=>u.pathname));
        expect(destinations.length).toBeGreaterThan(0);
        reached.push(...destinations);
      }
      expect([...new Set(reached)].sort()).toEqual(getGrammarLessonSummaries().map(l=>"/learn/"+l.tagCode).sort());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      if(dir)await page.screenshot({path:path.join(dir,"roadmap-"+width+".jpg"),type:"jpeg",quality:85,animations:"disabled"});
      expect(errors).toEqual([]);
    }finally{await context.close();}
  },60000);
});

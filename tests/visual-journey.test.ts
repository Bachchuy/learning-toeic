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
import {getAllGrammarLessons} from "@/core/grammarLessons";
import {JOURNEYS,sceneAsset,sentence,assemblyCorrect,chunkBank} from "@/features/vocab/lib/visual-journey";
const require=createRequire(import.meta.url);
const linkShim:Plugin={name:"journey-link",setup(b){
  b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"journey"}));
  b.onLoad({filter:/.*/,namespace:"journey"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));
}};
describe("Visual Journey reviewed content",()=>{
  it("maps each hotspot to an existing distinct non-IT sense with bounded coordinates",()=>{
    expect(JOURNEYS).toHaveLength(3);
    for(const j of JOURNEYS){
      expect(j.hotspots).toHaveLength(4);expect(new Set(j.hotspots.map(h=>h.scene)).size).toBe(4);
      for(const h of j.hotspots){
        expect(sceneAsset(h.scene)?.sources.some(s=>s!=="it")).toBe(true);
        expect(h.x).toBeGreaterThanOrEqual(10);expect(h.x).toBeLessThanOrEqual(90);
        expect(h.y).toBeGreaterThanOrEqual(15);expect(h.y).toBeLessThanOrEqual(85);
      }
    }
  });
  it("reuses exact source affirmative sentences and generates validated fixed assemblies",()=>{
    const lesson=getAllGrammarLessons().find(l=>l.tagCode==="tenses")!;
    for(const j of JOURNEYS){
      const g=j.grammar,source=lesson.tensesDetail!.tenses.find(t=>t.id===g.tenseId)!;
      expect(source.usages.map(u=>u.exampleEn)).toContain(sentence(g.affirmative));
      expect(sentence(g.negative)).toContain(" not ");
      for(const form of ["affirmative","negative"] as const){
        const chunks=g[form],ids=chunks.map(c=>c.id);
        expect(new Set(ids).size).toBe(ids.length);
        expect(assemblyCorrect(chunks,ids)).toBe(true);
        expect(assemblyCorrect(chunks,[...ids].reverse())).toBe(false);
        expect(assemblyCorrect(chunks,ids.slice(1))).toBe(false);
        expect(assemblyCorrect(chunks,ids.map(()=>ids[0]))).toBe(false);
        expect(chunkBank(chunks).map(c=>c.id).sort()).toEqual([...ids].sort());
      }
    }
  });
});
describe("Visual Journey actual Chromium",()=>{
  let browser:Browser,css:string,script:string;
  beforeAll(async()=>{
    const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
    const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
    css=compiled.build(scanner.scan());
    script=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {VisualJourney} from "./src/features/vocab/components/visual-journey";
      createRoot(document.getElementById("root")!).render(<main style={{padding:12,fontFamily:"Arial,sans-serif"}}><VisualJourney/></main>);
    `,[linkShim]);browser=await launchTestChromium();
  },30000);
  afterAll(async()=>{await browser?.close()});
  it.each([{width:360,id:"office"},{width:768,id:"station"},{width:1280,id:"hotel"}] as const)("completes $id journey at $width px",async({width,id})=>{
    const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    const page=await ctx.newPage(),errors:string[]=[],requests:string[]=[];
    page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
    const dir=captureQaEnabled()?process.env.CAPTURE_VISUAL_JOURNEY_DIR:undefined;
    const capture=async(name:string)=>{if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,name+"-"+width+".jpg"),type:"jpeg",quality:83,fullPage:true});}};
    const noOverflow=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    const audit=async()=>{const a=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);};
    try{
      await page.setContent('<html lang="vi"><head><title>Visual Journey</title></head><body><div id="root"></div></body></html>');
      await page.addStyleTag({content:css});await page.addScriptTag({content:script});
      await page.getByLabel("Chọn hành trình").selectOption(id);
      const j=JOURNEYS.find(x=>x.id===id)!;
      const next=page.getByRole("button",{name:/Sang ghép câu/});
      expect(await next.isDisabled()).toBe(true);
      await capture("scene");await audit();
      for(let i=0;i<4;i++){
        const h=j.hotspots[i],a=sceneAsset(h.scene)!;
        if(i===1){const button=page.getByRole("group",{name:"Danh sách điểm khám phá"}).getByRole("button").nth(i);await button.focus();await button.press("Enter");}
        else await page.getByRole("button",{name:"Điểm "+(i+1)+": "+h.clue,exact:true}).click();
        await page.getByRole("status").getByText(a.word,{exact:true}).waitFor();
      }
      expect(await next.isEnabled()).toBe(true);await noOverflow();await capture("scene-reveal");await next.click();
      const bank=page.getByRole("group",{name:"Các cụm từ"});
      const zone=page.getByRole("group",{name:"Vùng ghép câu"});
      const check=page.getByRole("button",{name:"Kiểm tra câu"});
      await check.waitFor();expect(await check.isDisabled()).toBe(true);
      // Deliberately incorrect sequence; verify that no progress is awarded.
      for(const c of [...j.grammar.affirmative].reverse())await bank.getByRole("button",{name:c.text,exact:true}).click();
      await check.click();await page.getByRole("status").getByText(/Chưa đúng trật tự/).waitFor();
      await page.getByRole("button",{name:"Xếp lại",exact:true}).click();
      for(const [i,c] of j.grammar.affirmative.entries()){
        const button=bank.getByRole("button",{name:c.text,exact:true});
        if(i===0&&width===1280)await button.dragTo(zone);
        else if(i===0){await button.focus();await button.press("Enter");}
        else await button.click();
      }
      await noOverflow();await capture("grammar");await audit();
      await check.click();await page.getByRole("status").getByText("Đúng trật tự!",{exact:true}).waitFor();
      await page.getByRole("button",{name:"Thử dạng còn lại"}).click();
      for(const c of j.grammar.negative)await bank.getByRole("button",{name:c.text,exact:true}).click();
      await check.click();await page.getByRole("status").getByText("Đúng trật tự!",{exact:true}).waitFor();
      await page.getByRole("button",{name:/Sang nhớ từ/}).click();
      for(let i=0;i<4;i++){
        const asset=sceneAsset(j.hotspots[i].scene)!;
        await page.getByRole("img",{name:asset.label,exact:true}).waitFor();
        if(i===0){await page.getByLabel("Từ tiếng Anh là gì?").fill(asset.word.toUpperCase());await page.getByRole("button",{name:"Kiểm tra",exact:true}).click();await page.getByRole("status").getByText("Chính xác!",{exact:true}).waitFor();}
        else if(i===1){await page.getByLabel("Từ tiếng Anh là gì?").fill("wrong");await page.getByRole("button",{name:"Kiểm tra",exact:true}).click();await page.getByRole("status").getByText("Chưa đúng",{exact:true}).waitFor();}
        else await page.getByRole("button",{name:"Xem đáp án",exact:true}).click();
        if(i===0){await capture("recall");await audit();}
        await page.getByRole("button",{name:i===3?"Hoàn thành":"Từ tiếp theo",exact:true}).click();
      }
      await page.getByRole("heading",{name:"Hoàn thành hành trình"}).waitFor();
      expect(await page.getByText("4 điểm khám phá · 2 dạng câu · 1/4 từ nhớ đúng lần đầu",{exact:true}).count()).toBe(1);
      await noOverflow();await capture("complete");
      await page.getByRole("button",{name:"Luyện lại hành trình"}).click();
      expect(await next.isDisabled()).toBe(true);
      expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);expect(errors).toEqual([]);
    }finally{await ctx.close();}
  },30000);
});

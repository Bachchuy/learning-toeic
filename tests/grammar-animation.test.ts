import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {describe,it,expect,beforeAll,afterAll} from "vitest";
import type {Browser} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import {Scanner} from "@tailwindcss/oxide";
import {bundleBrowserHarness,launchTestChromium} from "./helpers/chromium-react-harness";
import {PLACES,MODAL_SCENES,comparisonSentence} from "@/features/learn/components/grammar-animation-labs";
const require=createRequire(import.meta.url);
describe("Grammar Animation Studio",()=>{
 it("defines distinct positions and contextual modal examples",()=>{
  expect(PLACES.map(p=>p.word)).toEqual(["in","on","under","beside","between"]);
  expect(new Set(PLACES.map(p=>p.x+":"+p.y)).size).toBe(5);
  expect(PLACES.find(p=>p.word==="under")!.y).toBeGreaterThan(138);
  expect(MODAL_SCENES.map(m=>m.word)).toEqual(["can","may","should","must"]);
  for(const m of MODAL_SCENES)expect(m.sentence).toContain(" "+m.word+" ");
 });
 it("selects correct comparison for all speed pairs",()=>{for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)expect(comparisonSentence(a,b)).toBe(a===b?"A is as fast as B.":a>b?"A is faster than B.":"B is faster than A.");});
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {SpatialLab,VoiceMotionLab,ModalSceneLab,WordFactoryLab,ClauseBuilderLab,ComparisonSimulator} from "./src/features/learn/components/grammar-animation-labs";createRoot(document.getElementById("root")!).render(<main className="studio-grammar mx-auto max-w-3xl space-y-4 p-3"><SpatialLab/><VoiceMotionLab/><ModalSceneLab/><WordFactoryLab/><ClauseBuilderLab/><ComparisonSimulator/></main>);`);
  browser=await launchTestChromium();
 },30000);
 afterAll(async()=>{await browser?.close()});
 it.each([360,768,1280])("updates every illustration with accessible controls at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[],requests:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r.url()));
   await p.setContent('<html lang="vi"><head><title>Grammar Animation Studio</title></head><body><div id="root"></div></body></html>');
   await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const space=p.getByRole("region",{name:"Phòng thí nghiệm giới từ không gian"});
   for(const place of PLACES){
    const b=space.getByRole("button",{name:place.word,exact:true});await b.focus();await b.press("Enter");
    expect(await b.getAttribute("aria-pressed")).toBe("true");
    await space.getByRole("img",{name:"Quả bóng "+place.vi,exact:true}).waitFor();
    expect(await space.getByRole("status").innerText()).toContain("The ball is "+place.phrase+".");
    const object=space.locator("svg g[style]").last();
    expect(await object.getAttribute("style")).toContain("translate("+place.x+"px, "+place.y+"px)");
    expect(await object.evaluate(e=>Math.max(...getComputedStyle(e).transitionDuration.split(",").map(v=>parseFloat(v)*(v.trim().endsWith("ms")?0.001:1))))).toBeLessThanOrEqual(0.001);
   }
   await p.emulateMedia({reducedMotion:"no-preference"});
   const motionDuration=()=>space.locator("svg g[style]").last().evaluate(e=>Math.max(...getComputedStyle(e).transitionDuration.split(",").map(v=>parseFloat(v)*(v.trim().endsWith("ms")?0.001:1))));
   await expect.poll(motionDuration).toBeGreaterThanOrEqual(0.25);
   await space.getByRole("button",{name:"in",exact:true}).click();
   await space.getByRole("img",{name:"Quả bóng "+PLACES[0].vi,exact:true}).waitFor();
   await p.emulateMedia({reducedMotion:"reduce"});
   const voice=p.getByRole("region",{name:"Quan sát chuyển đổi chủ động – bị động"});
   await voice.getByRole("button",{name:"Quan sát bị động"}).click();
   await voice.getByRole("img",{name:/Hóa đơn đứng đầu câu/}).waitFor();
   expect((await voice.getByRole("status").locator('[lang="en"]').innerText()).replace(/\s+/g," ")).toBe("The invoices are checked by the clerk.");
   await voice.getByRole("button",{name:"Quan sát chủ động"}).click();
   expect((await voice.getByRole("status").locator('[lang="en"]').innerText()).replace(/\s+/g," ")).toBe("The clerk checks the invoices.");
   const modal=p.getByRole("region",{name:"Sắc thái trong tình huống công sở"});
   for(const m of MODAL_SCENES){
    await modal.getByRole("button",{name:m.word+" · "+m.label,exact:true}).click();
    await modal.getByRole("status").getByText(m.sentence,{exact:true}).waitFor();
    await modal.getByRole("img",{name:m.label,exact:true}).waitFor();
   }
   const word=p.getByRole("region",{name:"Word Factory · Xưởng tạo từ"});
   for(const [role,result] of [["Danh từ","success"],["Tính từ","successful"],["Trạng từ","successfully"],["Động từ","succeed"]]){
    await word.getByRole("button",{name:role,exact:true}).press("Enter");
    expect(await word.getByRole("status").locator("span").innerText()).toBe(result);
   }
   const clause=p.getByRole("region",{name:"Clause Builder · Xưởng mệnh đề"});
   await clause.getByRole("button",{name:"Thêm mệnh đề quan hệ"}).click();
   expect(await clause.getByRole("status").locator('[lang="en"]').innerText()).toBe("The clerk who works here is helpful.");
   await clause.getByRole("button",{name:"Câu đơn"}).click();
   expect(await clause.getByRole("status").locator('[lang="en"]').innerText()).toBe("The clerk is helpful.");
   const compare=p.getByRole("region",{name:"Comparison Simulator · Mô phỏng so sánh"});
   const speed=compare.getByRole("slider",{name:"Tốc độ A"});
   expect(await compare.getByRole("status").innerText()).toContain("A is faster than B.");
   await speed.press("ArrowLeft");await speed.press("ArrowLeft");await speed.press("ArrowLeft");
   expect(await compare.getByRole("status").innerText()).toContain("A is as fast as B.");
   await speed.press("ArrowLeft");
   expect(await compare.getByRole("status").innerText()).toContain("B is faster than A.");
   const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
   expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
  }finally{await ctx.close()}
 },45000);
});

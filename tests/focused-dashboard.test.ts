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
import {buildLearningRoadmap} from "@/core/roadmap";
import {buildDailyLearningPlan} from "@/core/daily-learning";
import {buildActivityDays} from "@/core/learning-analytics";
import type {DashboardSummaryResult} from "@/features/stats/actions";
const require=createRequire(import.meta.url);
const roadmap=buildLearningRoadmap([],650);
function fixture(kind:"new"|"due"|"unavailable"|"studied"):DashboardSummaryResult{
 const available=kind!=="unavailable",due=kind==="due"?7:0,reviewed=kind==="studied"?1:0;
 return {roadmap,streakDays:kind==="studied"?1:0,hasStudiedToday:kind==="studied",streakAvailable:available,includeItVocab:false,reviewedToday:available?reviewed:null,reviewQueueAvailable:available,masteryAvailable:available,practiceAvailability:null,dueCardsCount:due,totalReviewCardsCount:kind==="new"?0:7,recommendedTopic:null,topAttentionTopics:[],totalQuestionsAnswered:0,averageMasteryScore:0,recentActivity:available?buildActivityDays([],kind==="studied"?[{reviewed_at:"2026-12-11T03:00:00Z"}]:[],new Date("2026-12-11T05:00:00Z")):[],activityAvailable:available,dailyPlan:buildDailyLearningPlan({roadmap,dueCards:available?due:null,reviewedToday:available?reviewed:null,masteryAvailable:available,availableQuestions:null,reviewScopeSuffix:"&excludeDeck=it-vocab"})};
}
const fixtures=["new","due","unavailable","studied"].map(k=>fixture(k as "new"|"due"|"unavailable"|"studied"));
const shim:Plugin={name:"dashboard-harness",setup(b){
 b.onResolve({filter:/^next\/(link|image|navigation)$/},a=>({path:a.path,namespace:"dash"}));
 b.onResolve({filter:/^\.\.\/actions$/},a=>a.importer.includes("feedback-modal")?{path:"feedback-action",namespace:"dash"}:undefined);
 b.onLoad({filter:/.*/,namespace:"dash"},a=>({loader:"tsx",resolveDir:process.cwd(),contents:a.path==="next/link"?'export default function Link({href,children,prefetch,...rest}:{href:string;children:React.ReactNode;prefetch?:boolean}){return <a href={href} {...rest}>{children}</a>}':a.path==="next/image"?'export default function Image({priority,...props}:React.ImgHTMLAttributes<HTMLImageElement>&{priority?:boolean}){return <img {...props}/>}':a.path==="next/navigation"?'export function usePathname(){return window.location.pathname}':'export async function submitFeedbackAction(){return {success:false,message:"offline fixture"}}'}));
}};
describe("Focused Learning P0/P1 shell and Dashboard",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {AppNav} from "./src/components/layout/app-nav";import {DashboardView} from "./src/features/dashboard/components/dashboard-view";const data=${JSON.stringify(fixtures)};const root=createRoot(document.getElementById("root")!);window.mountDashboard=(i)=>root.render(<AppNav><DashboardView key={i} summary={data[i]}/></AppNav>);window.mountDashboard(0);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("preserves navigation and recommendations in four states at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route("http://dashboard.test/",route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Dashboard</title></head><body><div id="root"></div></body></html>'}));
   await p.route("http://dashboard.test/brand/**",route=>route.fulfill({contentType:"image/png",body:fs.readFileSync(path.join("public",new URL(route.request().url()).pathname))}));
   await p.goto("http://dashboard.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const nav=p.getByRole("navigation",{name:width<1024?"Điều hướng di động":"Các khu học tập"});
   await nav.waitFor();expect(await nav.getByRole("link").count()).toBe(4);
    const study=nav.getByRole("link",{name:"Học",exact:true});
    expect(await study.getAttribute("href")).toBe("/study");
    const stats=nav.getByRole("link",{name:"Tiến độ",exact:true});
    expect(await stats.isVisible()).toBe(true);expect(await stats.getAttribute("href")).toBe("/stats");
     const profile=width<1024?p.locator("header").getByRole("link",{name:/Hồ sơ/}):p.getByRole("link",{name:"Hồ sơ",exact:true});
     expect(await profile.getAttribute("href")).toBe("/profile");
    for(const link of await nav.getByRole("link").all()){const rect=await link.boundingBox();expect(rect!.width).toBeGreaterThanOrEqual(44);expect(rect!.height).toBeGreaterThanOrEqual(44);}
    expect(await study.locator("span").evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
   expect(await nav.getByRole("link").first().getAttribute("href")).toBe("/");
   expect(await nav.locator('[aria-current="page"]').count()).toBe(1);
   const noOverflow=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   for(let i=0;i<fixtures.length;i++){
    await p.evaluate(i=>(window as unknown as {mountDashboard:(i:number)=>void}).mountDashboard(i),i);
    const primary=p.getByTestId("daily-primary-action");await primary.waitFor();
    await expect.poll(()=>primary.getAttribute("href")).toBe(fixtures[i].dailyPlan.primary.href);
    expect(await p.locator("#main-content .learning-button-primary").count()).toBe(1);
    expect((await primary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await primary.boundingBox())!.y+(await primary.boundingBox())!.height).toBeLessThan(800);
    expect(await p.locator("h1").count()).toBe(1);await noOverflow();
    const other=p.getByText("Chọn hoạt động khác",{exact:true}),analysis=p.getByText("Xem phân tích học tập",{exact:true});
    expect(await other.locator("..").getAttribute("open")).toBeNull();expect(await analysis.locator("..").getAttribute("open")).toBeNull();
    await other.focus();await other.press("Enter");expect(await p.getByRole("link",{name:"Luyện nghe",exact:true}).isVisible()).toBe(true);
    for(const task of fixtures[i].dailyPlan.alternatives){expect(await other.locator("..").locator("a").evaluateAll(links=>links.map(a=>a.getAttribute("href")))).toContain(task.href);}
    await analysis.focus();await analysis.press("Enter");await noOverflow();
    if(i===2)expect(await p.getByText("Tiến độ chưa xác định.").isVisible()).toBe(true);
    else expect(await p.getByRole("group",{name:"Số câu luyện mỗi ngày trong 14 ngày"}).getByRole("group").count()).toBe(14);
    const a=await new AxeBuilder({page:p}).include("#main-content").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
    expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
    await other.click();await analysis.click();
    if((i===0||i===1)&&captureQaEnabled()){const dir=path.resolve("docs/qa/focused-dashboard");fs.mkdirSync(dir,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(dir,`dashboard-${i}-${width}.jpg`),type:"jpeg",quality:60});}
   }
   for(const route of ["/practice/new","/listening","/reading/fixture"]){
     await p.evaluate(route=>{history.replaceState(null,"",route);(window as unknown as {mountDashboard:(i:number)=>void}).mountDashboard(0);},route);
     await expect.poll(()=>study.getAttribute("aria-current")).toBe("page");
     expect(await nav.locator('[aria-current="page"]').count()).toBe(1);await noOverflow();
    }
    await p.evaluate(()=>{history.replaceState(null,"","/stats");(window as unknown as {mountDashboard:(i:number)=>void}).mountDashboard(1);});
    await expect.poll(()=>stats.getAttribute("aria-current")).toBe("page");
    await p.evaluate(()=>{history.replaceState(null,"","/practice/fixture");(window as unknown as {mountDashboard:(i:number)=>void}).mountDashboard(0);});
    await expect.poll(()=>nav.count()).toBe(0);
    expect(errors).toEqual([]);
  }finally{await ctx.close()}
 },90000);
});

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
import {getGrammarLessonSummaries} from "@/core/grammarLessons";

const require=createRequire(import.meta.url);
const tags=getGrammarLessonSummaries().map(l=>l.tagCode);
const shim:Plugin={name:"focused-study-link",setup(b){b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"focused-study"}));b.onLoad({filter:/.*/,namespace:"focused-study"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));}};

describe("RC-07 Focused Study actual page components",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {useState} from "react";
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {getRoadmapContextByTag} from "@/core/roadmap";
import {collectLessonHighlightsMap} from "@/core/lessonHighlights";
import {LearnIndexView} from "@/features/learn/components/learn-index-view";
import {LessonDetailView} from "@/features/learn/components/lesson-detail-view";
function App(){const [tag,setTag]=useState("index");const lesson=getGrammarLessonByCode(tag);return <><label htmlFor="test-route">Test route</label><select id="test-route" value={tag} onChange={e=>setTag(e.target.value)}><option value="index">index</option>{getGrammarLessonSummaries().map(l=><option key={l.tagCode}>{l.tagCode}</option>)}</select><main className="mx-auto max-w-5xl px-3">{lesson?<LessonDetailView key={tag} lesson={lesson} modules={buildLessonMicroModules(lesson)} roadmapContext={getRoadmapContextByTag(tag)} highlightsBySentence={collectLessonHighlightsMap(lesson)}/>:<LearnIndexView lessons={getGrammarLessonSummaries()}/>}</main></>}
createRoot(document.getElementById("root")!).render(<App/>);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("preserves learning functionality and optional controls at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));
   await p.route("http://focused-study.test/",route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://focused-study.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");await route.waitFor();
   const noOverflow=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   const output=path.resolve("docs/qa/rc07-focused-study");fs.mkdirSync(output,{recursive:true});
   const capture=async(name:string)=>{await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(output,`${name}-${width}.jpg`),type:"jpeg",quality:55});};
   const audit=async(name:string)=>{const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),`${name} at ${width}px`).toEqual([]);};
   await p.locator("#next-roadmap-step-heading").waitFor();await noOverflow();await capture("roadmap");await audit("roadmap");
   const map=p.locator("details").filter({hasText:"Xem bản đồ hành trình 4 chặng"});
   expect(await map.getAttribute("open")).toBeNull();await map.locator("summary").click();await expect.poll(()=>map.getAttribute("open")).not.toBeNull();await noOverflow();
   await p.getByRole("tab",{name:/16 chủ điểm/}).click();
   const advanced=p.locator("details").filter({hasText:"Lọc nâng cao và sắp xếp"});
   expect(await advanced.getAttribute("open")).toBeNull();
   await p.getByLabel("Tìm kiếm chủ điểm ngữ pháp").fill("tenses");
   await p.getByRole("heading",{name:"Thì động từ (Tenses)"}).waitFor();
   await advanced.locator("summary").click();await p.getByLabel("Sắp xếp theo").selectOption("time_asc");
   await p.getByRole("button",{name:"Đặt lại",exact:true}).click();
   await noOverflow();await capture("catalogue");await audit("catalogue");
   for(const tag of tags){
    await route.selectOption(tag);
    await p.locator("#lesson-observation").waitFor();
    expect(await p.locator("h1").count()).toBe(1);
    const shortcuts=p.locator("details").filter({hasText:"Các bước học và lối tắt"});
    expect(await shortcuts.getAttribute("open")).toBeNull();
    await shortcuts.locator("summary").click();
    const nav=p.getByRole("navigation",{name:"Các bước học tương tác"});
    expect(await nav.getByRole("link").count()).toBe(5);
    for(const link of await nav.getByRole("link").all()){const href=await link.getAttribute("href");expect(await p.locator(href!).count()).toBe(1);}
    await shortcuts.locator("summary").click();
    const lab=p.getByRole("region",{name:"Vận dụng tương tác"});
    expect(await lab.getByRole("button",{name:"Mở thực hành tương tác"}).getAttribute("aria-expanded")).toBe("false");
    if(width>=1024){
     const cheat=p.locator('aside[aria-label="Mục lục học phần và bảng tra nhanh"] section[aria-label="Tra nhanh dấu hiệu 5 giây"]');
     if(await cheat.count())expect(await cheat.getByRole("button").first().getAttribute("aria-expanded")).toBe("false");
    }
    await noOverflow();if(["tenses","passive_voice","word_form"].includes(tag)){await capture(tag);await audit(tag);}
    if(tag==="word_form"){
     const selectPart=async(index:number)=>{if(width<1024)await p.getByLabel("Chọn học phần",{exact:true}).selectOption(String(index));else await p.getByRole("navigation",{name:"Danh sách các học phần nhỏ"}).getByRole("button").nth(index).click();};
     const firstExercise=p.getByRole("group",{name:"Lựa chọn cho câu 1"});
     await firstExercise.getByRole("button").first().click();
     await p.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).first().click();
     const snapshot=await p.evaluate(()=>localStorage.getItem("toeic_learn_progress_v1"));
     expect(snapshot).toBeTruthy();
     await selectPart(1);
     const overview=p.locator("#lesson-observation details").first();
     await overview.locator(":scope > summary").waitFor();
     expect(await overview.getAttribute("open")).toBeNull();
     await shortcuts.locator("summary").click();
     await nav.getByRole("link",{name:/Khám phá/}).press("Enter");
     expect(await overview.getAttribute("open")).not.toBeNull();
     await p.locator("#lesson-discovery").waitFor();
     await noOverflow();await audit("word_form-part2");
     await selectPart(0);
     expect(await p.evaluate(()=>localStorage.getItem("toeic_learn_progress_v1"))).toBe(snapshot);
     await p.getByRole("navigation",{name:"Chọn câu tự luyện"}).getByRole("button").first().click();
     await p.getByText("Giải thích từng bước").first().waitFor();
     await noOverflow();
    }
   }
   expect(errors).toEqual([]);
  }finally{await ctx.close()}
 },120000);
});

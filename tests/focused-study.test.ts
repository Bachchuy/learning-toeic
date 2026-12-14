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
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {buildStudyScreens} from "@/features/learn/lib/lesson-flow";
import {getDiscoveryKey} from "@/features/learn/components/grammar-discovery-study";
import {DISCOVERY_TRANSFER} from "@/features/learn/lib/discovery-transfer";
import {getReviewItem} from "@/features/learn/lib/review-bank";
import type {ReviewVariant} from "@/features/learn/lib/adaptive-review";

// Secure mocked origin: Chromium only exposes Web Locks in secure contexts.
const studyOrigin="https://focused-study.test/";
const require=createRequire(import.meta.url);
const tags=getGrammarLessonSummaries().map(l=>l.tagCode);
const shim:Plugin={name:"focused-study-link",setup(b){b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"focused-study"}));b.onLoad({filter:/.*/,namespace:"focused-study"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));}};

describe("RC-07 Focused Study actual page components",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {useState,Fragment} from "react";
import {LearnAccountScope} from "@/features/learn/components/learn-account-scope";
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {getRoadmapContextByTag} from "@/core/roadmap";
import {collectLessonHighlightsMap} from "@/core/lessonHighlights";
import {LearnIndexView} from "@/features/learn/components/learn-index-view";
import {LessonDetailView} from "@/features/learn/components/lesson-detail-view";
function App(){const [tag,setTag]=useState("index"),[account,setAccount]=useState("legacy");const lesson=getGrammarLessonByCode(tag);const Scope=account==="legacy"?Fragment:LearnAccountScope;return <><label htmlFor="test-account" hidden>Test account</label><select hidden id="test-account" value={account} onChange={e=>setAccount(e.target.value)}><option>legacy</option><option>guest</option><option>account-a</option><option>account-b</option></select><label htmlFor="test-route">Test route</label><select id="test-route" value={tag} onChange={e=>setTag(e.target.value)}><option value="index">index</option>{getGrammarLessonSummaries().map(l=><option key={l.tagCode}>{l.tagCode}</option>)}</select><Scope {...(account==="legacy"?{}:{userId:account==="guest"?null:account})}><main className="mx-auto max-w-5xl px-3">{lesson?<LessonDetailView key={tag} lesson={lesson} modules={buildLessonMicroModules(lesson)} roadmapContext={getRoadmapContextByTag(tag)} highlightsBySentence={collectLessonHighlightsMap(lesson)}/>:<LearnIndexView lessons={getGrammarLessonSummaries()}/>}</main></Scope></>}
createRoot(document.getElementById("root")!).render(<App/>);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,1280])("visual polish audit at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:width===360?740:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));
   await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");
   // The harness controls are not part of the production UI.
   await p.addStyleTag({content:'#test-route,label[for="test-route"]{position:fixed;left:-9999px;top:0}'});
   const out=path.join(process.env.TEMP??process.cwd(),"toeic-p05");fs.mkdirSync(out,{recursive:true});
   async function capture(name:string){await p.screenshot({path:path.join(out,name+"-"+width+".jpg"),type:"jpeg",quality:35});}
   async function goto(tag:string,part:number,step:string){
    await route.selectOption(tag,{force:true});await p.evaluate(({part,step})=>{history.replaceState(null,"","/?part="+part+"&step="+step);window.dispatchEvent(new PopStateEvent("popstate"));},{part,step});
    await p.locator(`[data-guided-study][data-guided-topic="${tag}"][data-guided-part="${part}"][data-guided-screen="${step}"]`).waitFor();
   }
   await p.locator("#next-roadmap-step-heading").waitFor();await capture("roadmap");
   const start=await p.getByRole("link",{name:/Bắt đầu học · Bước/}).boundingBox();expect(start).not.toBeNull();expect(start!.y+start!.height).toBeLessThanOrEqual(width===360?740:900);
   const checks=[];
   for(const tag of tags){
    const lesson=getGrammarLessonByCode(tag)!,modules=buildLessonMicroModules(lesson);
    for(const [i,m] of modules.entries()){
     const screens=buildStudyScreens(lesson,m,i===modules.length-1);
     const sample=[screens[0],screens.find(s=>s.kind==="content"&&!!s.formula),screens.find(s=>s.kind==="tutor"),screens.find(s=>s.kind==="exercise"),screens.at(-1)].filter((s,i,a)=>s&&a.indexOf(s)===i);
     for(const screen of sample){
      await goto(tag,i+1,screen!.id);
      await p.getByRole("region",{name:"Nội dung đoạn học"}).getByRole("heading",{level:2}).waitFor();
      const metrics=await p.evaluate(()=>{
       const region=document.querySelector('[aria-label="Nội dung đoạn học"]') as HTMLElement;
       const footer=document.querySelector('[data-guided-study] footer') as HTMLElement;
       return {height:region.clientHeight,overflow:region.scrollWidth-region.clientWidth,docOverflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,footerBottom:footer.getBoundingClientRect().bottom,viewport:innerHeight};
      });
      checks.push({tag,part:i+1,step:screen!.id,...metrics});
      if(i===0&&["tenses","word_form","conditionals","passive_voice"].includes(tag)&&screen===screens[0])await capture(tag+"-intro");
      if(i===0&&tag==="word_form"&&screen!.kind==="exercise"){await capture("exercise");const check=await p.getByRole("button",{name:"Kiểm tra đáp án"}).boundingBox();expect(check).not.toBeNull();const region=await p.getByRole("region",{name:"Nội dung đoạn học"}).boundingBox();expect(check!.y+check!.height).toBeLessThanOrEqual(region!.y+region!.height);}
      if(i===0&&tag==="subject_verb"&&screen!.kind==="tutor")await capture("tutor");
     }
    }
   }
   fs.writeFileSync(path.join(out,"metrics-"+width+".json"),JSON.stringify(checks,null,2));
   expect(checks.filter(m=>m.overflow>1||m.docOverflow>1||m.footerBottom-m.viewport>1)).toEqual([]);
   console.log("P05 sampled "+checks.length+" screens at "+width+"px; min pane "+Math.min(...checks.map(m=>m.height))+"px; max pane overflow "+Math.max(...checks.map(m=>m.overflow))+"px; max document overflow "+Math.max(...checks.map(m=>m.docOverflow))+"px; max footer clipping "+Math.max(...checks.map(m=>m.footerBottom-m.viewport))+"px");
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },180000);
 it.each([360,1280])("pedagogy primer and immediate practice at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));
   await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");
   for(const tag of tags){
    await p.evaluate(()=>{history.replaceState(null,"","/");window.dispatchEvent(new PopStateEvent("popstate"));});
    await route.selectOption(tag);
    const primer=p.locator('[data-pedagogy-primer="'+tag+'"]');
    await primer.waitFor();
    if(await primer.getAttribute("open")===null)await primer.locator(":scope > summary").click();
    expect(await primer.locator("p[lang=en]").isVisible()).toBe(true);
    expect(await primer.locator("ol > li").count()).toBe(2);
    expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),tag).toBe(true);
   }
   await p.evaluate(()=>{history.replaceState(null,"","/?part=1&step=rule-0");window.dispatchEvent(new PopStateEvent("popstate"));});
   await route.selectOption("subject_verb");
   const guided=p.locator("[data-guided-study]");
   await guided.getByRole("button",{name:"Tiếp tục",exact:true}).click();
   const region=guided.getByRole("region",{name:"Nội dung đoạn học"});
   await region.getByRole("heading",{name:"Vận dụng ngay"}).waitFor();
   await region.getByRole("button",{name:"B. list",exact:true}).click();
   expect(await region.getByRole("status").innerText()).toContain("Chính xác");
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },60000);
 it.each(["guest", "account-a"])("keeps unsaved exercise, confirmation and position isolated and retryable: %s", async account => {
  const ctx = await browser.newContext({viewport: {width: 360, height: 820}});
  try {
   const p = await ctx.newPage();
   await p.route(studyOrigin, r => r.fulfill({contentType: "text/html", body:'<html lang="vi"><div id="root"></div></html>'}));
   await p.goto(studyOrigin);
   const key = "toeic_learn_progress_v1:" + (account === "guest" ? "guest" : "user:" + account);
   const mod = buildLessonMicroModules(getGrammarLessonByCode("word_form")!)[0];
   const solved = Object.fromEntries(mod.exercises.filter(e => e.id !== "wf-position-noun-1").map(e =>
     [e.id, e.kind === "fill_blank" ? {typedAnswer: e.acceptedAnswers[0], isCorrect: true} : {selectedIndex: e.correctIndex, isCorrect: true}]));
   await p.evaluate(({key, solved}) => {
    localStorage.setItem(key, JSON.stringify({word_form:{solved, recallMode:false}}));
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v) {
      if (k === key && !document.body.dataset.allowWrites) throw new DOMException("full", "QuotaExceededError");
      original.call(this,k,v);
    };
   }, {key, solved});
   await p.addStyleTag({content: css});
   await p.addScriptTag({content: script});
   const accounts = p.locator("#test-account"), route = p.getByLabel("Test route");
   await accounts.selectOption(account,{force:true});
   async function go(step: string, part=1) {
    await p.evaluate(({step,part}) => {
     history.replaceState(null,"","/?part="+part+"&step="+step);
     window.dispatchEvent(new PopStateEvent("popstate"));
    },{step,part});
   }
   const read = () => p.evaluate(k => JSON.parse(localStorage.getItem(k)!).word_form,key);
   await go("exercise-wf-position-noun-1");
   await route.selectOption("word_form");
   const region = p.getByRole("region",{name:"Nội dung đoạn học"});
   await p.locator('[data-learn-save="failed"]').waitFor({timeout:5000});
   await region.getByRole("button",{name:/adjustment/}).click();
   await region.getByRole("button",{name:"Kiểm tra đáp án"}).click();
   await region.getByText("Chính xác",{exact:true}).waitFor();
   await go("exercise-wf-ex-x1",5);
   const input = region.getByPlaceholder("Nhập đáp án tiếng Anh");
   await input.fill("draft");
   await region.getByRole("button",{name:"Kiểm tra đáp án"}).click();
   await region.getByRole("button",{name:"Làm lại",exact:true}).click();
   await input.fill("agreement");
   await region.getByRole("button",{name:"Kiểm tra đáp án"}).click();
   await region.getByText("Chính xác",{exact:true}).waitFor();
   await go("finish");
   await region.getByRole("button",{name:"Đánh dấu đã học xong"}).click();
   await region.getByText(/Chờ xác nhận lưu học phần/).waitFor();
   expect((await read()).solved["wf-position-noun-1"]).toBeUndefined();
   expect((await read()).confirmedModules).toBeUndefined();
   expect(await p.evaluate(() => window.dispatchEvent(new Event("beforeunload",{cancelable:true})))).toBe(false);
   await route.selectOption("index");
   if (account !== "guest") {
    await p.locator("[data-progress-sync-pending]").waitFor();
    expect(await p.locator("[data-progress-sync]").count()).toBe(0);
   }
   await accounts.selectOption("account-b",{force:true});
   expect(await p.locator("[data-learn-save]").count()).toBe(0);
   await accounts.selectOption(account,{force:true});
   await p.evaluate(() => {document.body.dataset.allowWrites = "yes";});
   await p.getByRole("button",{name:"Thử lưu lại"}).click();
   await p.locator("[data-learn-save]").waitFor({state:"detached",timeout:5000});
   const saved = await read();
   expect(saved.solved["wf-position-noun-1"].isCorrect).toBe(true);
   expect(saved.solved["wf-ex-x1"]).toEqual({typedAnswer:"agreement",isCorrect:true});
   expect(saved.position).toEqual({part:0,step:"finish"});
   expect(saved.confirmedModules["part-"+mod.index]).toBe(true);
   expect(await p.evaluate(() => localStorage.getItem("toeic_learn_progress_v1:user:account-b"))).toBeNull();
   expect(await p.evaluate(() => window.dispatchEvent(new Event("beforeunload",{cancelable:true})))).toBe(true);
  } finally {await ctx.close();}
 },30000);

 it.each(["invalid","unavailable"])("protects old data during %s reads and retains new preferences", async reason => {
  const ctx=await browser.newContext();
  try {
   const p=await ctx.newPage();
   await p.route(studyOrigin,r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><div id="root"></div></html>'}));
   await p.goto(studyOrigin);
   const scope = "toeic_learn_progress_v1:guest";
   const original = reason === "invalid" ? "{" : JSON.stringify({tenses:{solved:{},recallMode:false}});
   await p.evaluate(({scope,original,reason})=>{
    localStorage.setItem(scope,original);
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function(k) {
     if (k===scope && reason==="unavailable" && !document.body.dataset.allowReads) throw new DOMException("denied","SecurityError");
     return get.call(this,k);
    };
   },{scope,original,reason});
   await p.addScriptTag({content:script});
   await p.locator("#test-account").selectOption("guest",{force:true});
   await p.getByLabel("Test route").selectOption("tenses");
   await p.locator("[data-guided-study] header summary").first().click();
   await p.getByRole("button",{name:"Ẩn bản dịch",exact:true}).click();
   await p.locator('[data-learn-save="'+reason+'"]').waitFor({timeout:5000});
   await p.getByRole("button",{name:"Hiện bản dịch",exact:true}).waitFor();
   await p.evaluate(()=>{document.body.dataset.allowReads="yes";});
   expect(await p.evaluate(k=>localStorage.getItem(k),scope)).toBe(original);
   if (reason==="invalid") {
    await p.getByRole("button",{name:"Thử lưu lại"}).click();
    await p.locator('[data-learn-save="invalid"]').waitFor();
    expect(await p.evaluate(k=>localStorage.getItem(k),scope)).toBe(original);
    await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({tenses:{solved:{},recallMode:false}})),scope);
   }
   await p.getByRole("button",{name:"Thử lưu lại"}).click();
   await expect.poll(()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).tenses.recallMode,scope)).toBe(true);
  } finally {await ctx.close();}
 },30000);

 it("refuses to replay a stale change after locks return",async()=>{
  const ctx=await browser.newContext();
  try {
   const p=await ctx.newPage();
   await p.route(studyOrigin,r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><div id="root"></div></html>'}));
   await p.goto(studyOrigin);
   const key="toeic_learn_progress_v1:guest";
   await p.evaluate(()=>{Object.defineProperty(navigator,"locks",{value:undefined,configurable:true});});
   await p.addScriptTag({content:script});
   await p.locator("#test-account").selectOption("guest",{force:true});
   await p.getByLabel("Test route").selectOption("tenses");
   await p.locator("[data-guided-study] header summary").first().click();
   await p.getByRole("button",{name:"Ẩn bản dịch",exact:true}).click();
   await p.locator('[data-learn-save="unavailable"]').waitFor({timeout:5000});
   const newer=JSON.stringify({tenses:{solved:{},recallMode:false,position:{part:0,step:"rule-1"}}});
   await p.evaluate(({key,newer})=>{
    Reflect.deleteProperty(navigator,"locks");
    localStorage.setItem(key,newer);
   },{key,newer});
   await p.getByRole("button",{name:"Thử lưu lại"}).click();
   await p.locator('[data-learn-save="conflict"]').waitFor({timeout:5000});
   expect(await p.evaluate(k=>localStorage.getItem(k),key)).toBe(newer);
  } finally {await ctx.close();}
 },30000);

 it("verifies an uncertain review without ever incrementing it twice",async()=>{
  const ctx=await browser.newContext();
  try {
   const p=await ctx.newPage();
   await p.route(studyOrigin,r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><div id="root"></div></html>'}));
   await p.goto(studyOrigin);
   const key="toeic_learn_progress_v1:user:account-a";
   await p.evaluate(k=>{
    const now=Date.now();
    localStorage.setItem(k,JSON.stringify({subject_verb:{solved:{},review:{subject:{level:3,dueAt:now-1000,lastAt:now-86400000,lastWrong:null,lastVariant:2,attempts:3}}}}));
    const set=Storage.prototype.setItem,get=Storage.prototype.getItem;
    Storage.prototype.setItem=function(name,v) {
     set.call(this,name,v);
     if(name===k) document.body.dataset.writes=String(1+Number(document.body.dataset.writes||0));
    };
    Storage.prototype.getItem=function(name) {
     if(name===k && document.body.dataset.writes && !document.body.dataset.allowReads) throw new DOMException("denied","SecurityError");
     return get.call(this,name);
    };
   },key);
   await p.addScriptTag({content:script});
   await p.locator("#test-account").selectOption("account-a",{force:true});
   await p.getByRole("button",{name:"Ôn ngay",exact:true}).click();
   const review=p.locator('[data-discovery-transfer="subject"]');
   await review.getByRole("group",{name:"Chọn đáp án vận dụng"}).getByRole("button").nth(getReviewItem("subject",3).correct).click();
   const verify=p.getByRole("button",{name:"Kiểm tra lại",exact:true});
   await verify.waitFor({timeout:5000});
   await review.getByText("Lịch ôn tạm thời, chưa xác nhận lưu.").waitFor();
   await verify.click();
   await verify.waitFor();
   await p.evaluate(()=>{document.body.dataset.allowReads="yes";});
   await verify.click();
   await p.locator("[data-learn-save]").waitFor({state:"detached",timeout:5000});
   expect(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)!).subject_verb.review.subject.attempts,key)).toBe(4);
   expect(await p.evaluate(()=>document.body.dataset.writes)).toBe("1");
  } finally {await ctx.close();}
 },30000);

 it("isolates scoped progress and restores saved lesson position",async()=>{
  const ctx=await browser.newContext({viewport:{width:360,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage();
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));
   await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const account=p.locator("#test-account"),route=p.getByLabel("Test route");
   await p.evaluate(()=>{localStorage.setItem("toeic_learn_progress_v1",JSON.stringify({tenses:{solved:{},recallMode:true}}));window.dispatchEvent(new Event("toeic:learn-progress-changed"));});
   await account.selectOption("account-a",{force:true});
   await p.getByRole("button",{name:"Chuyển tiến độ cũ của tôi"}).click();
   await expect.poll(()=>p.evaluate(()=>localStorage.getItem("toeic_learn_progress_v1"))).toBeNull();
   await route.selectOption("tenses");
   await p.evaluate(()=>{history.replaceState(null,"","/?part=1&step=present_simple-negative");window.dispatchEvent(new PopStateEvent("popstate"));});
   await p.locator('[data-present-form="negative"]').waitFor();
   await expect.poll(()=>p.evaluate(()=>JSON.parse(localStorage.getItem("toeic_learn_progress_v1:user:account-a")||"{}").tenses?.position?.step)).toBe("present_simple-negative");
   await route.selectOption("index");await p.getByRole("tab",{name:/16 chủ điểm/}).click();
   await p.locator('a[href="/learn/tenses?part=1&step=present_simple-negative"]').waitFor();
   await account.selectOption("account-b",{force:true});
   expect(await p.locator('a[href="/learn/tenses?part=1&step=present_simple-negative"]').count()).toBe(0);
   await account.selectOption("guest",{force:true});
   expect(await p.locator('a[href="/learn/tenses?part=1&step=present_simple-negative"]').count()).toBe(0);
   await account.selectOption("account-a",{force:true});
   await p.getByRole("tab",{name:/16 chủ điểm/}).click();
   await p.locator('a[href="/learn/tenses?part=1&step=present_simple-negative"]').waitFor();
  }finally{await ctx.close();}
 },30000);
 it("restores a legacy present-simple form from its URL at 360px",async()=>{
  const ctx=await browser.newContext({viewport:{width:360,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage();
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));
   await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   await p.getByLabel("Test route").selectOption("tenses");
   const region=p.getByRole("region",{name:"Nội dung đoạn học"});
   await region.locator("[data-present-form]").waitFor();
   await region.getByRole("group",{name:"Loại động từ"}).getByRole("button",{name:"Động từ be",exact:true}).click();
   await region.getByRole("group",{name:"Dạng câu hiện tại đơn"}).getByRole("button",{name:"Nghi vấn",exact:true}).click();
   expect(await region.locator("[data-present-form]").getAttribute("data-present-kind")).toBe("be");
   await p.evaluate(()=>{history.replaceState(null,"","/?part=1&step=present_simple-negative");window.dispatchEvent(new PopStateEvent("popstate"));});
   await region.locator('[data-present-form="negative"][data-present-kind="verb"]').waitFor({timeout:10000});
   expect(await region.locator("[data-present-example] p[lang=en]").innerText()).toContain("do not");
  }finally{await ctx.close();}
 },30000);
 it.each([360,1280])("study completion is explicit and reflected on roadmap at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");
   await route.selectOption("word_form");
   const mods=buildLessonMicroModules(getGrammarLessonByCode("word_form")!);
   async function goto(part:number,id:string){await p.evaluate(({part,id})=>{history.replaceState(null,"","/?part="+part+"&step="+id);window.dispatchEvent(new PopStateEvent("popstate"));},{part,id});}
   const region=p.getByRole("region",{name:"Nội dung đoạn học"});
   await goto(1,"finish");
   await region.getByRole("button",{name:"Làm câu còn thiếu"}).waitFor();
   expect(await region.getByRole("button",{name:"Đánh dấu đã học xong"}).count()).toBe(0);
   const solved=Object.fromEntries(mods.flatMap(m=>m.exercises.map(e=>[e.id,e.kind==="fill_blank"?{typedAnswer:e.acceptedAnswers[0],isCorrect:true}:{selectedIndex:e.correctIndex,isCorrect:true}])));
   solved[mods[0].exercises[0].id].isCorrect=false;
   await p.evaluate(solved=>{localStorage.setItem("toeic_learn_progress_v1",JSON.stringify({word_form:{solved,recallMode:false}}));window.dispatchEvent(new Event("toeic:learn-progress-changed"));},solved);
   for(let i=0;i<mods.length;i++){
     await goto(i+1,"finish");await region.getByRole("button",{name:"Đánh dấu đã học xong"}).click();await region.locator("[data-module-complete]").waitFor();
     if(i===0)expect(await region.locator("[data-module-complete]").innerText()).toContain("Cần củng cố");
   }
   expect(await region.locator("[data-topic-completion]").innerText()).toContain("Đã học xong chủ điểm");
   await route.selectOption("index");
   const progress=p.getByRole("progressbar",{name:"Tiến độ học lý thuyết 16 chủ điểm"});
   await progress.waitFor();expect(await progress.getAttribute("aria-valuenow")).toBe("6");
   expect(await p.getByText(/Đạt chuẩn luyện đề: 0\/16/).count()).toBe(1);
   await p.getByRole("button",{name:/Chặng 1:/}).click();
   expect(await p.locator('[data-study-topic="word_form"]').innerText()).toContain("Đã học xong");
   await route.selectOption("word_form");await goto(1,"finish");await region.locator("[data-module-complete]").waitFor();
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },45000);
 it.each([360,1280])("practice prerequisites and no answer leak at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   await p.getByLabel("Test route").selectOption("word_form");
   async function goto(part:number,id:string){await p.evaluate(({part,id})=>{history.replaceState(null,"","/?part="+part+"&step="+id);window.dispatchEvent(new PopStateEvent("popstate"));},{part,id});}
   const region=p.getByRole("region",{name:"Nội dung đoạn học"});
   await goto(1,"exercise-wf-position-noun-1");
   await region.getByText(/The manager announced an/).waitFor();
   expect(await region.getByText("Danh từ làm trung tâm cụm danh từ",{exact:false}).count()).toBe(0);
   await region.getByRole("button",{name:/adjustment/}).click();
   await region.getByRole("button",{name:"Kiểm tra đáp án"}).click();
   expect(await region.getByText("Danh từ làm trung tâm cụm danh từ",{exact:false}).count()).toBe(1);
   await goto(5,"word-formation-bridge");
   await region.getByText(/Nhận diện từ loại và tự tạo dạng từ/).waitFor();
   await goto(5,"exercise-wf-ex-x1");
   await region.getByText(/The two companies reached an/).waitFor();
   expect(await region.getByText("Danh từ đứng sau mạo từ 'an'",{exact:false}).count()).toBe(0);
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },45000);
 it.each([360,1280])("V2 adaptive review uses four variants and distinguishes assisted retries at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));
   await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   await p.evaluate(()=>{const now=Date.now();localStorage.setItem("toeic_learn_progress_v1",JSON.stringify({subject_verb:{solved:{},review:{subject:{level:3,dueAt:now-1000,lastAt:now-86400000,lastWrong:null,lastVariant:2,attempts:3}}}}));window.dispatchEvent(new Event("toeic:learn-progress-changed"));});
   const panel=p.locator("[data-adaptive-review]");await panel.getByRole("button",{name:"Ôn ngay",exact:true}).click();
   const review=panel.locator('[data-discovery-transfer="subject"]');
   const variants=review.locator("[data-review-variant]");await variants.waitFor();
   expect(await variants.getAttribute("data-review-variant")).toBe("3");
   const options=review.getByRole("group",{name:"Chọn đáp án vận dụng"}).getByRole("button");
   await review.getByText("Gợi ý cách suy luận",{exact:true}).click();
   await options.nth(getReviewItem("subject",3).correct).click();
   const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("toeic_learn_progress_v1")||"{}").subject_verb.review.subject);
   await expect.poll(async() => (await read()).level).toBe(1);
   const previous=await read();
   await review.getByRole("button",{name:"Làm lại câu vận dụng"}).click();
   await options.nth(getReviewItem("subject",3).correct).click();
   expect(await read()).toEqual(previous);
   const visited=new Set([3]);
   for(let i=0;i<3;i++){
    await review.getByRole("button",{name:"Thử câu tương tự"}).click();
    const v=Number(await variants.getAttribute("data-review-variant")) as ReviewVariant;
    expect(visited.has(v)).toBe(false);visited.add(v);
    await options.nth(getReviewItem("subject",v).correct).click();
    expect(await review.getByRole("status").innerText()).toContain("Chính xác!");
   }
   expect(visited.size).toBe(4);
   await expect.poll(async() => (await read()).level).toBe(1);
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },45000);
 it.each([360,1280])("adaptive review follows a missed answer into a new question at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");await route.waitFor();
   expect(await p.locator("[data-adaptive-review]").count()).toBe(0);
   const lesson=getGrammarLessonByCode("subject_verb")!,modules=buildLessonMicroModules(lesson);
   const part=modules.findIndex((m,i)=>buildStudyScreens(lesson,m,i===modules.length-1).some(x=>x.kind==="content"&&getDiscoveryKey("subject_verb",x.formula)==="subject"));
   const id=buildStudyScreens(lesson,modules[part],part===modules.length-1).find(x=>x.kind==="content"&&getDiscoveryKey("subject_verb",x.formula)==="subject")!.id;
   await p.evaluate(({part,id})=>{history.replaceState(null,"","/?part="+(part+1)+"&step="+id);window.dispatchEvent(new PopStateEvent("popstate"));},{part,id});
   await route.selectOption("subject_verb");
   await p.locator('[data-grammar-discovery="subject"] > summary').click();
   const transfer=p.locator('[data-discovery-transfer="subject"]');
   await transfer.locator(":scope > summary").click();
   await transfer.getByRole("group",{name:"Chọn đáp án vận dụng"}).getByRole("button").first().click();
   await route.selectOption("index");
   const panel=p.locator("[data-adaptive-review]");
   await panel.getByText("1 kỹ năng cần ôn ngay").waitFor();
   await panel.getByRole("button",{name:"Ôn ngay",exact:true}).click();
   const review=panel.locator('[data-discovery-transfer="subject"]');
   await review.getByText(/The manager of the regional offices/).waitFor();
   expect(await review.getByRole("status").count()).toBe(0);
   await review.getByText("Xem lại lỗi lần trước (nếu cần)",{exact:true}).click();
   await review.getByRole("group",{name:"Chọn đáp án vận dụng"}).getByRole("button").nth(1).click();
   expect(await review.getByRole("status").innerText()).toContain("Chính xác!");
   await panel.getByText("Chưa có kỹ năng đến hạn").waitFor();
   await panel.getByRole("button",{name:"Đóng bài ôn"}).click();
   const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem("toeic_learn_progress_v1")||"{}"));
   expect(stored.subject_verb.review.subject.level).toBe(1);
   expect(stored.subject_verb.review.subject.lastVariant).toBe(1);
   expect(stored.subject_verb.solved).toEqual({});
   expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },45000);
 it.each([360,1280])("contextual discovery activities at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   for(const [tag,key] of Object.entries({word_form:"word",subject_verb:"subject",conjunctions_prepositions:"conjunction",gerund_infinitive:"gerund",modals:"modal",comparisons:"comparison",conditionals:"conditional",relative_clauses:"relative",inversion:"inversion",collocations:"collocation",parallel_structure:"parallel",nouns_pronouns:"pronoun",adjectives_adverbs:"adjective"})){
    const lesson=getGrammarLessonByCode(tag)!;const modules=buildLessonMicroModules(lesson);let part=-1,id="";
    for(const [i,m] of modules.entries()){const found=buildStudyScreens(lesson,m,i===modules.length-1).find(x=>x.kind==="content"&&getDiscoveryKey(tag,x.formula)===key);if(found){part=i;id=found.id;break}}
    expect(part,tag).toBeGreaterThanOrEqual(0);
    await p.evaluate(({part,id})=>{history.replaceState(null,"","/?part="+(part+1)+"&step="+id);window.dispatchEvent(new PopStateEvent("popstate"));},{part,id});
    await p.getByLabel("Test route").selectOption(tag);
    const activity=p.locator('[data-grammar-discovery="'+key+'"]');
    await activity.waitFor({timeout:5000});
    await activity.locator(":scope > summary").click();
    expect(await activity.getAttribute("open")).not.toBeNull();
    if(["subject","conjunction","gerund","modal","collocation","parallel","pronoun","adjective"].includes(key)){
      const answer=activity.getByRole("group",{name:"Trả lời khám phá"}).getByRole("button");
      await answer.first().click();await activity.getByRole("status").waitFor();
    }
    if(key==="relative"||key==="inversion"){
      await activity.getByRole("button",{name:key==="relative"?"Ghép hai câu":"Thực hiện đảo ngữ"}).click();
      await activity.getByRole("group",{name:"Trả lời khám phá"}).getByRole("button").last().click();
      expect(await activity.getByRole("status").innerText()).toContain("Đúng.");
    }
    const transfer=activity.locator("[data-discovery-transfer]");
    await transfer.locator(":scope > summary").click();
    const options=transfer.getByRole("group",{name:"Chọn đáp án vận dụng"}).getByRole("button");
    const question=DISCOVERY_TRANSFER[key];
    expect(await options.count()).toBe(4);
    expect(await transfer.getByRole("status").count()).toBe(0);
    await options.nth((question.correct+1)%4).click();
    expect(await transfer.getByRole("status").innerText()).toContain("Chưa phù hợp");
    await options.nth(question.correct).click();
    expect(await transfer.getByRole("status").innerText()).toContain("Chính xác!");
    await transfer.getByText("Vì sao các phương án khác không phù hợp?",{exact:true}).click();
    expect(await transfer.locator("details[open] p").count()).toBe(3);
    await transfer.getByRole("button",{name:"Làm lại câu vận dụng"}).click();
    expect(await transfer.getByRole("status").count()).toBe(0);
    expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),tag).toBe(true);
   }
   for(const [tag,key,formulaStart] of [
     ["conjunctions_prepositions","time","BY +"],
     ["passive_voice","voice-simple","am/is/are + V3"],
     ["passive_voice","voice-aspect","have/has/had + been"],
     ["passive_voice","voice-modal","modal (can"],
     ["participles","participle-active","V-ing + NOUN"],
     ["participles","participle-passive","V-ed + NOUN"],
     ["tenses","tense",""]
   ]){
    const lesson=getGrammarLessonByCode(tag)!;const modules=buildLessonMicroModules(lesson);let part=-1,id="";
    for(const [i,m] of modules.entries()){const found=buildStudyScreens(lesson,m,i===modules.length-1).find(x=>x.kind==="content"&&(key==="tense"?x.id==="present_simple-usage-1":x.formula?.startsWith(formulaStart)));if(found){part=i;id=found.id;break}}
    expect(part,key).toBeGreaterThanOrEqual(0);
    await p.getByLabel("Test route").selectOption(tag);
    await p.evaluate(({part,id})=>{history.replaceState(null,"","/?part="+(part+1)+"&step="+id);window.dispatchEvent(new PopStateEvent("popstate"));},{part,id});
    if(key==="time")await p.locator('[data-grammar-discovery="time"] > summary').click();
    const transfer=p.locator('[data-discovery-transfer="'+key+'"]');
    await transfer.locator(":scope > summary").click();
    const options=transfer.getByRole("group",{name:"Chọn đáp án vận dụng"}).getByRole("button");
    const question=DISCOVERY_TRANSFER[key];
    await options.nth((question.correct+1)%4).click();
    await transfer.getByRole("button",{name:"Xem đáp án",exact:true}).click();
    expect(await transfer.getByRole("status").innerText()).toContain("Đáp án mẫu");
    expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),key).toBe(true);
   }
   expect(errors).toEqual([]);
  }finally{await ctx.close();}
 },90000);
 it.each([360,768,1280])("compact roadmap and modal formula at %dpx",async width=>{
    const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    try{
      const p=await ctx.newPage(),errors:string[]=[];
      p.on("pageerror",e=>errors.push(e.message));
      await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));
      await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
      await p.locator("#next-roadmap-step-heading").waitFor();
      const stage=p.getByRole("button",{name:/Chặng 1:/});
      await stage.waitFor();
      expect(await stage.getAttribute("aria-expanded")).toBe("false");
      await stage.click();expect(await stage.getAttribute("aria-expanded")).toBe("true");
      await stage.click();expect(await stage.getAttribute("aria-expanded")).toBe("false");
      await p.getByLabel("Test route").selectOption("modals");
      const lesson=getGrammarLessonByCode("modals")!,parts=buildLessonMicroModules(lesson);
      const screen=buildStudyScreens(lesson,parts[0],parts.length===1).find(s=>s.kind==="content"&&s.title.includes("Should have"));
      expect(screen).toBeDefined();
      const guided=p.locator("[data-guided-study]");
      await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
      await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(screen!.id);
      const region=guided.getByRole("region",{name:"Nội dung đoạn học"});
      const formula=region.locator("[data-grammar-formula]");
      expect(await formula.locator('[data-formula-role="modal"]').allTextContents()).toEqual(["should have","must have"]);
      const marks=region.locator("mark[data-grammar-role]");
      expect(await marks.allTextContents()).toEqual(["should have","checked"]);
      await expect.poll(async()=>[await marks.first().evaluate(e=>getComputedStyle(e).color),await formula.locator('[data-formula-role="modal"]').first().evaluate(e=>getComputedStyle(e).color)]).toEqual(["rgb(126, 34, 206)","rgb(126, 34, 206)"]);
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      await p.evaluate(()=>{history.replaceState(null,"","/");window.dispatchEvent(new PopStateEvent("popstate"));});
      await p.getByLabel("Test route").selectOption("conjunctions_prepositions");
      const intro=guided.getByRole("region",{name:"Nội dung đoạn học"});
      await intro.getByText(/Hai từ có thể cùng nghĩa tiếng Việt/).waitFor();
      expect(await intro.getByText(/ba nhóm: tương phản, nguyên nhân và thời gian/).count()).toBe(1);
      await guided.getByRole("button",{name:"Tiếp tục",exact:true}).click();
      const comparisons=intro.locator("[data-formula-row]");
      await expect.poll(()=>comparisons.count()).toBe(2);
      expect(await comparisons.nth(0).innerText()).toContain("Although");
      expect(await comparisons.nth(1).innerText()).toContain("Despite");
      // Sample both rows in the same layout frame, even during navigation.
      const gap=await comparisons.evaluateAll(rows=>rows[1].getBoundingClientRect().top-rows[0].getBoundingClientRect().bottom);
      expect(gap).toBeGreaterThanOrEqual(-1);
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      await p.evaluate(()=>{history.replaceState(null,"","/");window.dispatchEvent(new PopStateEvent("popstate"));});
      await p.getByLabel("Test route").selectOption("participles");
      await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
      await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("rule-1");
      await region.locator("[data-participle-contrast]").waitFor();
      expect(await region.locator("[data-formula-legend]").count()).toBe(0);
      expect(await region.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(1);
      await region.getByRole("button",{name:"Ví dụ 2",exact:true}).click();
      expect(await region.locator("[data-formula-legend]").innerText()).toContain("quá khứ phân từ");
      const reduced=region.locator("[data-participle-contrast]");
      await reduced.getByRole("button",{name:"Rút gọn mệnh đề",exact:true}).click();
      expect(await reduced.getByText("the document attached to the email",{exact:true}).count()).toBe(1);
      await reduced.getByRole("button",{name:"Chịu tác động",exact:true}).click();
      expect(await reduced.getByRole("status").innerText()).toContain("được đính kèm");
      await p.evaluate(()=>{history.replaceState(null,"","/");window.dispatchEvent(new PopStateEvent("popstate"));});
      await p.getByLabel("Test route").selectOption("passive_voice");
      await guided.getByText("Mục lục và tùy chọn",{exact:true}).click();
      await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("rule-0");
      const voice=region.locator("[data-voice-transform]");
      await voice.waitFor();
      for(let i=0;i<3;i++)await voice.getByRole("button",{name:"Hiện bước tiếp",exact:true}).click();
      expect(await voice.getByText("are",{exact:true}).count()).toBe(1);
      await voice.getByRole("checkbox",{name:"Hiện tác nhân"}).uncheck();
      expect(await voice.getByText("by the clerk",{exact:true}).count()).toBe(0);
      await voice.getByRole("button",{name:"Bị động, có thể bỏ by",exact:true}).click();
      expect(await voice.getByText(/Đúng. Đối tượng chịu tác động/).count()).toBe(1);
      await voice.getByRole("button",{name:"Tương lai đơn",exact:true}).click();
      for(let i=0;i<3;i++)await voice.getByRole("button",{name:"Hiện bước tiếp",exact:true}).click();
      expect(await voice.getByText("will be",{exact:true}).count()).toBe(1);
      expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      expect(errors).toEqual([]);
    }finally{await ctx.close();}
  },30000);
 it.each([360,768,1280])("preserves learning functionality and optional controls at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));
   await p.route(studyOrigin,route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto(studyOrigin);await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");await route.waitFor();
   const noOverflow=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   const output=path.resolve("docs/qa/rc07-focused-study");fs.mkdirSync(output,{recursive:true});
   const capture=async(name:string)=>{await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(output,`${name}-${width}.jpg`),type:"jpeg",quality:55});};
   const audit=async(name:string)=>{const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),`${name} at ${width}px`).toEqual([]);};
   await p.locator("#next-roadmap-step-heading").waitFor();await noOverflow();await capture("roadmap");await audit("roadmap");
   const stage=p.getByRole("button",{name:/Chặng 1:/});
   expect(await stage.isVisible()).toBe(true);
   expect(await stage.getAttribute("aria-expanded")).toBe("false");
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
    await p.evaluate(()=>{history.replaceState(null,"","/");window.dispatchEvent(new PopStateEvent("popstate"));});
    await route.selectOption(tag);
    const guided=p.locator("[data-guided-study]");
    await guided.waitFor();
    await p.locator('label[for="test-route"],#test-route').evaluateAll(els=>els.forEach(el=>(el as HTMLElement).style.display="none"));
    await p.evaluate(()=>window.scrollTo(0,0));
    const lessonData=getGrammarLessonByCode(tag)!;const parts=buildLessonMicroModules(lessonData);
    const screens=buildStudyScreens(lessonData,parts[0],parts.length===1);
    const region=guided.getByRole("region",{name:"Nội dung đoạn học"});
    await region.getByRole("heading",{level:2,name:screens[0].title,exact:true}).waitFor();
    const next=guided.getByRole("button",{name:"Tiếp tục",exact:true});
    const nextBox=await next.boundingBox();expect(nextBox).toBeTruthy();expect(nextBox!.y+nextBox!.height).toBeLessThanOrEqual(900);
    expect(await p.evaluate(()=>document.documentElement.scrollHeight<=window.innerHeight+1)).toBe(true);
    await next.press("Enter");
    await expect.poll(()=>new URL(p.url()).searchParams.get("step")).toBe(screens[1].id);
    await region.getByRole("heading",{level:2,name:screens[1].title,exact:true}).waitFor();
    await guided.getByRole("button",{name:"Quay lại",exact:true}).click();
    await expect.poll(()=>new URL(p.url()).searchParams.get("step")).toBe(screens[0].id);
    if(["word_form","tenses","passive_voice"].includes(tag)){await capture("guided-"+tag);await audit("guided-"+tag);}
    if(tag==="tenses"){
     const formPicker=region.getByRole("group",{name:"Dạng câu hiện tại đơn"});
     const kindPicker=region.getByRole("group",{name:"Loại động từ"});
     for(const [kind,label,count] of [["verb","Động từ thường",2],["be","Động từ be",3]] as const){
      await kindPicker.getByRole("button",{name:label,exact:true}).click();
      for(const [form,caption] of [["affirmative","Khẳng định"],["negative","Phủ định"],["question","Nghi vấn"]] as const){
       await formPicker.getByRole("button",{name:caption,exact:true}).click();
       const block=region.locator("[data-present-form]");
       expect(await block.getAttribute("data-present-form")).toBe(form);expect(await block.getAttribute("data-present-kind")).toBe(kind);
       const examples=block.getByRole("group",{name:"Chọn chủ ngữ minh họa"}).getByRole("button");
       expect(await examples.count()).toBe(count);
       const seen=new Set<string>();
       for(let i=0;i<count;i++){await examples.nth(i).click();seen.add(await block.locator("[data-present-example] p[lang=en]").innerText());expect(await block.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(1);}
       expect(seen.size).toBe(count);
       expect(await block.locator("[data-formula-role]").count()).toBeGreaterThan(1);
       await noOverflow();expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
      }
     }
     await capture("t1-be-question");await audit("t1-be-question");
     await p.evaluate(()=>{history.replaceState(null,"","/?part=1&step=present_simple-negative");window.dispatchEvent(new PopStateEvent("popstate"));});
     await region.locator('[data-present-form="negative"][data-present-kind="verb"]').waitFor({timeout:10000});
     expect(await region.locator("[data-present-form]").getAttribute("data-present-form")).toBe("negative");
     await expect.poll(()=>region.locator("[data-present-form]").getAttribute("data-present-kind")).toBe("verb");
     await capture("t1-verb-negative");await audit("t1-verb-negative");
     const menu=guided.getByText("Mục lục và tùy chọn",{exact:true});
     for(const id of ["tutor-0","tutor-present-simple-does","tutor-present-simple-be"]){
      if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
      await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(id);
      const screen=screens.find(s=>s.id===id);if(screen?.kind!=="tutor")throw Error(id);
      const sentence=region.locator("[data-tutor-sentence]"),choices=region.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
      expect(await sentence.locator("mark").count()).toBe(0);
      await choices.nth((screen.question.correct+1)%3).click();expect(await region.getByRole("status").getAttribute("data-result")).toBe("retry");
      expect(await sentence.locator("mark").count()).toBe(0);
      await choices.nth(screen.question.correct).click();expect(await region.getByRole("status").getAttribute("data-result")).toBe("correct");
      expect(await sentence.locator("mark").count()).toBe(screen.question.solutionRoles?.length??0);
      await noOverflow();
     }
     await capture("t1-tutor-be");await audit("t1-tutor-be");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("present_continuous-notes");
     const notes=region.locator("[data-present-continuous-notes]");
     await notes.getByRole("button",{name:"Đổi nghĩa",exact:true}).click();
     expect(await notes.getByText("I am thinking about the plan.",{exact:true}).count()).toBe(1);
     await notes.getByRole("button",{name:"Dấu hiệu",exact:true}).click();
     expect(await notes.getByText("I need help now.",{exact:true}).count()).toBe(1);
     await noOverflow();await audit("t2-continuous-notes");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("present_continuous-form");
     const matrix=region.locator("[data-tense-form-matrix]");
     expect(await matrix.locator("tbody tr").count()).toBe(3);
     await matrix.getByRole("button",{name:"Nghi vấn",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("Is the clerk checking the invoices now?");
     await noOverflow();await capture("t2-continuous-matrix");await audit("t2-continuous-matrix");
     const subjects=region.getByRole("group",{name:"Chọn chủ ngữ minh họa"});
     await subjects.getByRole("button",{name:"I",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("Am I checking the invoices now?");
     await subjects.getByRole("button",{name:"You / we / they",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("Are they checking the invoices now?");
     await matrix.getByRole("button",{name:"Phủ định",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("They are not checking the invoices now.");
     await noOverflow();
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByText("Ma trận 12 thì",{exact:true}).click();
     const overview=guided.locator("[data-tense-overview-matrix]");
     expect(await overview.locator("tbody button").count()).toBe(12);
     await overview.getByRole("button",{name:"Quá khứ đơn",exact:true}).click();
     await expect.poll(()=>region.locator("[data-tense-matrix-study]").getAttribute("data-tense-matrix-study")).toBe("past_simple");
     await region.getByRole("button",{name:"Động từ be",exact:true}).click();
     await region.locator("[data-tense-form-matrix]").getByRole("button",{name:"Phủ định",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("The office was not quiet yesterday.");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Chọn học phần",{exact:true}).selectOption("0");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("present_simple-form");
    }
    if(tag==="word_form"){
     const menu=guided.getByText("Mục lục và tùy chọn",{exact:true});
     const possessive=screens.find(s=>s.kind==="content"&&s.title.startsWith("Sau Tính từ sở hữu"))!;
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(possessive.id);
     const marks=region.locator("mark[data-grammar-role]");
     await expect.poll(()=>marks.allTextContents()).toEqual(["her","outstanding","performance"]);
     await expect.poll(()=>marks.evaluateAll(els=>els.map(e=>({role:e.getAttribute("data-grammar-role"),color:getComputedStyle(e).color})))).toEqual([
       {role:"possessive",color:"rgb(109, 40, 217)"},
       {role:"adjective",color:"rgb(154, 52, 18)"},
       {role:"noun",color:"rgb(15, 118, 110)"},
      ]);
     const legend=region.getByRole("group",{name:"Chú giải vai trò ngữ pháp"});
     expect(await legend.innerText()).toContain("Tính từ sở hữu");expect(await legend.innerText()).toContain("Danh từ / cụm danh từ");
     await capture("guided-possessive-semantic");await audit("guided-possessive-semantic");
     const preposition=screens.find(s=>s.kind==="content"&&s.title==="Sau Giới từ")!;
     expect(preposition.kind==="content"&&preposition.examples?.length).toBe(3);
     expect(screens.some(s=>s.label==="Ví dụ bổ sung")).toBe(false);
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(preposition.id);
     const examples=region.getByRole("group",{name:"Chọn ví dụ"});
     await examples.getByRole("button",{name:"Ví dụ 2",exact:true}).click();
     await region.getByText(/The two parties agreed/).first().waitFor();
     await region.getByText(/To là giới từ trong agree to something/).waitFor();
     await capture("guided-preposition");
     for(const [exampleNumber,sentence,wrong,correct,marked] of [
      [2,"The committee objected to the proposed fee.","objected","the proposed fee",["to","the proposed fee"]],
      [1,"We apologize for the unexpected delay.","We","the unexpected delay",["for","the unexpected delay"]],
      [3,"Before signing the contract, read the terms carefully.","read the terms","signing the contract",["Before","signing the contract"]],
     ] as const){
      await examples.getByRole("button",{name:"Ví dụ "+exampleNumber,exact:true}).click();
      await region.getByText("Thử tự nhận diện",{exact:true}).click();
      const practice=region.locator("[data-recognition-practice]");
      await practice.getByText(sentence,{exact:true}).waitFor();
      expect(await practice.locator("mark").count()).toBe(0);
      await practice.getByRole("button",{name:wrong,exact:true}).click();
      await practice.getByRole("status").getByText(/Chưa đúng/).waitFor();
      expect(await practice.locator("mark").count()).toBe(0);
      await practice.getByRole("button",{name:correct,exact:true}).click();
      await practice.getByRole("status").getByText(/Chính xác/).waitFor();
      expect(await practice.locator("mark").allTextContents()).toEqual([...marked]);
      const success=practice.getByRole("button",{name:correct,exact:true});expect(await success.getAttribute("data-result")).toBe("correct");await expect.poll(()=>success.evaluate(e=>({opacity:getComputedStyle(e).opacity,color:getComputedStyle(e).color}))).toEqual({opacity:"1",color:"rgb(4, 120, 87)"});expect(await success.locator(".study-check").count()).toBe(1);
      await practice.getByRole("button",{name:"Làm lại câu này",exact:true}).click();
      expect(await practice.locator("mark").count()).toBe(0);
      await region.getByText("Thử tự nhận diện",{exact:true}).click();
     }
     await region.evaluate(el=>el.scrollTo(0,0));await capture("guided-preposition-ing");await audit("guided-preposition-ing");
     expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
     const tutor=screens.find(s=>s.kind==="tutor")!;
     if(tutor.kind!=="tutor")throw Error("Missing tutor");
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(tutor.id);
     const nounSentence=region.locator("[data-tutor-sentence]");
     await expect.poll(()=>nounSentence.locator("mark").allTextContents()).toEqual(["a new budget"]);
     expect(await nounSentence.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(0);
     expect(await nounSentence.locator("mark").evaluateAll(els=>els.every(e=>getComputedStyle(e).textDecorationLine.includes("underline")))).toBe(true);
     const answers=region.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
     await answers.nth((tutor.question.correct+1)%3).click();expect(await region.getByRole("status").getAttribute("data-result")).toBe("retry");
     expect(await nounSentence.locator("mark").allTextContents()).toEqual(["a new budget"]);
     expect(await nounSentence.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(0);
     await answers.nth(tutor.question.correct).click();
     const correctAnswer=answers.nth(tutor.question.correct);expect(await correctAnswer.getAttribute("data-result")).toBe("correct");
     await expect.poll(()=>nounSentence.locator("mark").allTextContents()).toEqual(["a","new","budget"]);
     // React may reuse a mark whose color is changing; reduced-motion CSS still has
      // a 0.01ms transition. Assert semantic roles and the final exact palette.
      await expect.poll(()=>nounSentence.locator("mark").evaluateAll(els=>els.map(e=>({role:e.getAttribute("data-grammar-role"),color:getComputedStyle(e).color})))).toEqual([
       {role:"determiner",color:"rgb(109, 40, 217)"},
       {role:"adjective",color:"rgb(154, 52, 18)"},
       {role:"noun",color:"rgb(15, 118, 110)"},
      ]);
     await expect.poll(()=>correctAnswer.evaluate(e=>getComputedStyle(e).backgroundColor)).toBe("rgb(236, 253, 245)");
     await expect.poll(()=>correctAnswer.evaluate(e=>getComputedStyle(e).opacity)).toBe("1");
     await expect.poll(()=>correctAnswer.locator(".study-check").evaluate(e=>getComputedStyle(e).animationName)).toBe("none");
     await audit("guided-tutor-correct");await capture("guided-tutor-correct");
     await p.emulateMedia({reducedMotion:"no-preference"});
     await expect.poll(()=>correctAnswer.locator(".study-check").evaluate(e=>getComputedStyle(e).animationName)).toBe("study-check-pop");
     await p.emulateMedia({reducedMotion:"reduce"});
     expect(await next.isVisible()).toBe(true);
     const exercise=screens.find(s=>s.kind==="exercise")!;
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(exercise.id);
     await expect.poll(()=>guided.locator("details").first().getAttribute("open")).toBeNull();
     await region.getByRole("group",{name:"Lựa chọn cho câu 1"}).getByRole("button").first().click();
     await region.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).click();
     await region.getByText("Giải thích từng bước",{exact:true}).waitFor();
     await next.click();await guided.getByRole("button",{name:"Quay lại",exact:true}).click();
     await region.getByText("Giải thích từng bước",{exact:true}).waitFor();
     await region.getByRole("button",{name:"Làm lại",exact:true}).click();
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("finish");
     await guided.getByRole("button",{name:"Học phần tiếp",exact:true}).click();await expect.poll(()=>new URL(p.url()).searchParams.get("part")).toBe("2");
     await guided.getByRole("button",{name:"Quay lại",exact:true}).click();await expect.poll(()=>new URL(p.url()).searchParams.get("step")).toBe("finish");
     for(const partIndex of [1,2,3,4]){
      await menu.click();await guided.getByLabel("Chọn học phần",{exact:true}).selectOption(String(partIndex));
      for(let ruleIndex=0;ruleIndex<(partIndex===4?0:3);ruleIndex++){
       await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("rule-"+ruleIndex);
       const formula=region.locator("[data-grammar-formula]");
       await formula.waitFor();expect(await formula.locator("[data-formula-role]").count()).toBeGreaterThanOrEqual(2);
       expect(await region.locator("[data-inline-english]").count()).toBeGreaterThanOrEqual(partIndex===3||ruleIndex===2&&partIndex===1?0:1);
       if(partIndex===1&&ruleIndex===1){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        await tabs.getByRole("button",{name:"Ví dụ 2",exact:true}).click();
        expect(await region.locator('mark[data-grammar-role="linkingVerb"]').first().innerText()).toBe("are");
        await expect.poll(async()=>[await formula.locator('[data-formula-role="linkingVerb"]').first().evaluate(e=>getComputedStyle(e).color),await region.locator('mark[data-grammar-role="linkingVerb"]').first().evaluate(e=>getComputedStyle(e).color)]).toEqual(["rgb(185, 28, 28)","rgb(185, 28, 28)"]);
        await capture("g1-linking-formula");await audit("g1-linking-formula");
       }
       if(partIndex===3&&ruleIndex===2){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        for(const [name,count] of [["decide",4],["compete",5],["rely",4],["succeed",4]] as const){
         await tabs.getByRole("button",{name:"Họ từ "+name,exact:true}).click();
         const family=region.locator("[data-word-family]");
         expect(await family.getAttribute("data-word-family")).toBe(name);
         expect(await family.locator("[data-family-entry]").count()).toBe(count);
         expect(await family.locator("mark").count()).toBe(count);
         expect(await family.innerText()).not.toContain("->");
         await noOverflow();
        }
        await tabs.getByRole("button",{name:"Họ từ compete",exact:true}).click();
        expect(await region.locator("[data-family-entry]").evaluateAll(els=>els.map(e=>e.getAttribute("data-family-entry")))).toEqual(["compete","competition","competitor","competitive","competitively"]);
        await capture("g3-word-family");await audit("g3-word-family");
       }
       if(partIndex===3&&ruleIndex===1){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        for(const [i,suffix] of ["ify","en","ize","ate","ify","ise"].entries()){
         await tabs.getByRole("button",{name:"Ví dụ "+(i+1),exact:true}).click();
         expect(await region.locator("mark").allTextContents()).toEqual([suffix]);
         expect(await region.locator("mark").first().getAttribute("data-grammar-role")).toBe("verbSuffix");
        }
        await capture("g3-suffix-focus");await audit("g3-suffix-focus");
       }
       if(partIndex===2&&ruleIndex===2){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        for(const [number,word] of [[3,"carefully"],[4,"patiently"]] as const){
         await tabs.getByRole("button",{name:"Ví dụ "+number,exact:true}).click();
         expect(await region.locator('mark[data-grammar-role="adverb"]').last().innerText()).toBe(word);
         const sentence=region.locator('p[lang="en"]').first();
         expect((await sentence.innerText()).endsWith(word+".")).toBe(true);
        }
        await capture("g2-final-adverb");await audit("g2-final-adverb");
       }
       await noOverflow();expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
      }
      if(partIndex===4){
       for(const [id,expected] of [
        ["signal-0",["tion","sion","ment","ance","ence","ity","ness","er","or"]],
        ["signal-1",["able","ible","ive","al","ous","ful","ic","ent"]],
        ["signal-2",["ly","ly"]],
        ["signal-4",["ize","ise","ate","en","ify"]]
       ] as const){
        if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
        await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(id);
        const recap=region.locator("[data-suffix-recap]");
        expect(await recap.locator("mark").allTextContents()).toEqual([...expected]);
        expect(await recap.locator("mark:not([data-suffix-ending])").count()).toBe(0);
        await noOverflow();
        expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
        if(id==="signal-0"){await capture("g4-suffix-noun");await audit("g4-suffix-noun");}
       }
       for(const [i,bad,good] of [[0,"application","applicant"],[1,"efficiently","manner"],[2,"duplication","duplicate"]] as const){
        await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("trap-"+i);
        const trap=region.locator("[data-word-form-trap]");
        expect(await trap.locator("[data-trap-error]").innerText()).toBe(bad);
        expect(await trap.locator("mark[data-grammar-role]").first().innerText()).toBe(good);
        expect(await trap.getByText("Không phù hợp",{exact:true}).count()).toBe(1);
        expect(await trap.locator("[data-trap-lead]").innerText()).not.toBe("");
        expect(await trap.locator("[data-trap-pattern]").count()).toBe(i===0?1:2);
        expect(await trap.locator("[data-trap-takeaway]").innerText()).toContain("Cách tránh bẫy:");
        expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
        await noOverflow();
        if(i===1){await capture("g4-trap-ly");await audit("g4-trap-ly");}
       }
      }
      const entries=buildStudyScreens(lessonData,parts[partIndex],false).filter(s=>s.kind==="tutor");
      expect(entries).toHaveLength(partIndex===4?7:3);
      for(const entry of entries){
       if(entry.kind!=="tutor")throw Error("Missing question");
       await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(entry.id);
       const q=entry.question,sentence=region.locator("[data-tutor-sentence]");
       const blank=/_{3,}/.test(q.sentence);
       const expected=blank?[]:(q.promptRoles??[]).map(s=>s.text);
       await expect.poll(()=>sentence.locator("mark").allTextContents()).toEqual(expected);
       expect(await sentence.locator("p").innerText()).toBe(q.sentence);
       expect(await sentence.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(0);
       const choices=region.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
       await choices.nth((q.correct+1)%q.choices.length).click();
       expect(await sentence.locator("mark").allTextContents()).toEqual(expected);
       await choices.nth(q.correct).click();
       expect(await sentence.locator("p").innerText()).toBe(q.sentence.replace(/_{3,}/,q.choices[q.correct].label));
       expect(await sentence.locator("mark").allTextContents()).toEqual(q.solutionRoles!.map(s=>s.text));
       expect(await choices.nth(q.correct).getAttribute("data-result")).toBe("correct");
       expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
       await noOverflow();
       if(["tutor-adj-link","tutor-adv-degree","tutor-verb-suffix","tutor-trap-ly","tutor-mixed-adverb"].includes(entry.id)){await capture(entry.id);await audit(entry.id);}
      }
     }
     await menu.click();await guided.getByLabel("Chọn học phần",{exact:true}).selectOption("0");

    }
    await guided.getByRole("button",{name:"Tra cứu toàn bài",exact:true}).click();
    const toggle=p.getByRole("button",{name:width<1024?"Từng phần":"Chuyển sang từng phần ngắn",exact:true});
    await toggle.click();
    await p.locator('label[for="test-route"],#test-route').evaluateAll(els=>els.forEach(el=>(el as HTMLElement).style.display=""));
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
    expect(await p.locator("#lesson-observation details").first().getAttribute("open")).toBeNull();
    if(tag==="tenses"){
     const form=p.getByRole("group",{name:"Dạng câu hiện tại đơn",exact:true});
     await form.getByRole("button",{name:"Phủ định",exact:true}).click();await p.locator("[data-present-example]").getByText("They do not check invoices on Sundays.",{exact:true}).waitFor();
     await form.getByRole("button",{name:"Nghi vấn",exact:true}).click();await p.locator("[data-present-example]").getByText("Do they check invoices every morning?",{exact:true}).waitFor();
     await form.getByRole("button",{name:"Khẳng định",exact:true}).click();await noOverflow();
    }
    if(tag==="word_form"){
     const selectPart=async(index:number)=>{if(width<1024)await p.getByLabel("Chọn học phần",{exact:true}).selectOption(String(index));else await p.getByRole("navigation",{name:"Danh sách các học phần nhỏ"}).getByRole("button").nth(index).click();};
     const lesson=getGrammarLessonByCode(tag)!;const mod=buildLessonMicroModules(lesson)[0];const rules=mod.section!.rules;
     if(rules.length>1){const picker=p.getByRole("combobox",{name:"Chọn quy tắc",exact:true});await picker.selectOption("1");await p.getByRole("heading",{name:rules[1].title,exact:true}).waitFor();expect(await p.getByRole("heading",{name:rules[0].title,exact:true}).count()).toBe(0);await picker.selectOption("0");}
     const examples=rules[0].examples;if(examples.length>1){const controls=p.getByRole("group",{name:"Điều hướng ví dụ",exact:true});await controls.getByRole("button",{name:"Tiếp →"}).click();await expect.poll(()=>controls.innerText()).toContain("2/"+examples.length);await controls.getByRole("button",{name:"← Trước"}).click();await expect.poll(()=>controls.innerText()).toContain("1/"+examples.length);}
     const firstExercise=p.getByRole("group",{name:"Lựa chọn cho câu 1"});
     await firstExercise.getByRole("button").first().click();
     await p.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).first().click();
     await p.locator("[data-learn-save]").waitFor({state:"detached"});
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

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
import {getLessonTutorSteps,LESSON_TUTOR_STEPS} from "@/features/learn/lib/lesson-tutor";
const require=createRequire(import.meta.url);
const tags=getGrammarLessonSummaries().map(l=>l.tagCode);
describe("Guided lesson tutor",()=>{
 it("provides reasoning and transfer for every topic, independent of exam data",()=>{
  expect(Object.keys(LESSON_TUTOR_STEPS).sort()).toEqual([...tags].sort());
  expect(getLessonTutorSteps("unknown")).toEqual([]);
  expect(getLessonTutorSteps("constructor")).toEqual([]);
  for(const tag of tags){
   const steps=getLessonTutorSteps(tag);expect(steps).toHaveLength(2);
   expect(steps[0].sentence).not.toBe(steps[1].sentence);
   for(const s of steps){expect(s.choices).toHaveLength(3);expect(new Set(s.choices.map(c=>c.label)).size).toBe(3);expect(new Set(s.choices.map(c=>c.feedback)).size).toBe(3);expect(s.correct).toBeGreaterThanOrEqual(0);expect(s.correct).toBeLessThan(s.choices.length);expect(s.hint).toBeTruthy();}
  }
 });
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {useState} from "react";import {LessonTutor} from "./src/features/learn/components/lesson-tutor";function App(){const [tag,setTag]=useState("word_form");return <main className="mx-auto max-w-3xl p-3"><label htmlFor="topic">Topic</label><select id="topic" value={tag} onChange={e=>setTag(e.target.value)}>{${JSON.stringify(tags)}.map(t=><option key={t}>{t}</option>)}</select><LessonTutor key={tag} tagCode={tag}/><div id="lesson-practice">Practice</div></main>}createRoot(document.getElementById("root")!).render(<App/>);`);
  browser=await launchTestChromium();
 },30000);
 afterAll(async()=>{await browser?.close()});
 it.each([360,768,1280])("guides all sixteen topics and preserves state at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[],requests:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r.url()));
   await p.route("http://tutor.test/",route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Lesson Tutor</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://tutor.test/");
   await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const select=p.getByLabel("Topic");await select.waitFor();
   for(const tag of tags){
    await select.selectOption(tag);
    const tutor=p.getByRole("region",{name:"Gia sư tương tác"}),start=tutor.getByRole("button",{name:"Bắt đầu hỏi đáp"});
    expect(await start.getAttribute("aria-expanded")).toBe("false");
    expect(await tutor.locator("#lesson-tutor-content").isVisible()).toBe(false);
    await start.focus();await start.press("Enter");
    const [first,second]=getLessonTutorSteps(tag);
    const sentence=tutor.locator("[data-tutor-sentence]");
    expect(await sentence.locator("mark").count()).toBe(0);
    await tutor.getByRole("heading",{name:first.prompt,exact:true}).waitFor();
    expect(await tutor.getByRole("heading",{name:first.prompt,exact:true}).evaluate(e=>document.activeElement===e)).toBe(true);
    const choices=tutor.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
    const wrong=(first.correct+1)%3;
    await choices.nth(wrong).click();
    await tutor.getByRole("status").getByText(first.choices[wrong].feedback,{exact:true}).waitFor();
    expect(await tutor.getByRole("button",{name:"Thử câu mới"}).count()).toBe(0);
    await tutor.getByRole("button",{name:"Gợi ý"}).click();await tutor.getByText(first.hint,{exact:false}).waitFor();
    await tutor.getByRole("button",{name:"Thu gọn gia sư"}).click();await start.click();
    expect(await choices.nth(wrong).getAttribute("aria-pressed")).toBe("true");
    if(tag==="word_form"){
     await tutor.getByRole("button",{name:"Xem cách giải"}).click();
     await tutor.getByText("Đáp án: "+first.choices[first.correct].label,{exact:true}).waitFor();
     expect(await sentence.locator("p").innerText()).toBe("The project was a remarkable success.");
     expect(await sentence.locator("mark").allTextContents()).toEqual(["a","remarkable","success"]);
    }else{
     await choices.nth(first.correct).click();
     await tutor.getByRole("status").getByText(first.choices[first.correct].feedback,{exact:true}).waitFor();
    }
    await tutor.getByRole("button",{name:"Thử câu mới"}).click();await tutor.getByRole("heading",{name:second.prompt,exact:true}).waitFor();
    expect(await choices.nth(wrong).getAttribute("aria-pressed")).toBe("false");
    await choices.nth(second.correct).focus();await choices.nth(second.correct).press("Enter");
    if(tag==="word_form"){expect(await sentence.locator("p").innerText()).toBe("The team completed the task successfully.");expect(await sentence.locator("mark").allTextContents()).toEqual(["completed","successfully"]);}
    await tutor.getByRole("button",{name:"Xem kết quả phiên"}).click();
    await tutor.getByRole("heading",{name:"Hoàn thành phiên hỏi đáp"}).waitFor();
    await tutor.getByText(/1\/2 câu/).waitFor();
    await tutor.getByRole("button",{name:"Học lại"}).click();await tutor.getByRole("heading",{name:first.prompt,exact:true}).waitFor();
    expect(await choices.nth(first.correct).getAttribute("aria-pressed")).toBe("false");
    if(tag==="word_form"||tag==="modals"){
     const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
     expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
    }
    expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   }
   expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r)&&r!=="http://tutor.test/")).toEqual([]);
   expect(await p.evaluate(()=>localStorage.length)).toBe(0);
  }finally{await ctx.close()}
 },90000);
});

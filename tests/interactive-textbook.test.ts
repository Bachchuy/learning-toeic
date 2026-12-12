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
import {getGrammarLessonByCode,getGrammarLessonSummaries} from "@/core/grammarLessons";
import {GRAMMAR_SKETCHES} from "@/features/learn/components/grammar-sketch";
import {CONTRAST_PROMPTS} from "@/features/learn/components/lesson-practice-lab";
const require=createRequire(import.meta.url);
const shim:Plugin={name:"textbook-link",setup(b){b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"textbook"}));b.onLoad({filter:/.*/,namespace:"textbook"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));}};
const tags=getGrammarLessonSummaries().map(l=>l.tagCode);
const tenses=getGrammarLessonByCode("tenses")!.tensesDetail!.tenses;
describe("Interactive Textbook",()=>{
 it("covers all sixteen existing topics with exactly four shared labs and twelve contrast activities",()=>{
  expect([...Object.keys(CONTRAST_PROMPTS),"tenses","word_form","passive_voice","conditionals"].sort()).toEqual([...tags].sort());
  for(const tag of Object.keys(CONTRAST_PROMPTS) as (keyof typeof CONTRAST_PROMPTS)[]){expect(CONTRAST_PROMPTS[tag]).toHaveLength(2);expect(GRAMMAR_SKETCHES[tag].before.join(" ")).not.toEqual(GRAMMAR_SKETCHES[tag].after.join(" "));}
 });
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {useState} from "react";import {LessonPracticeLab,LessonLearningPath} from "./src/features/learn/components/lesson-practice-lab";function App(){const [tag,setTag]=useState("tenses");return <main className="studio-grammar mx-auto max-w-4xl space-y-3 p-3"><label htmlFor="topic">Topic</label><select id="topic" value={tag} onChange={e=>setTag(e.target.value)}>{${JSON.stringify(tags)}.map(t=><option key={t}>{t}</option>)}</select><LessonLearningPath/><div id="lesson-observation">Quan sát</div><button id="lesson-discovery">Khám phá</button><div id="lesson-explanation">Giải thích</div><LessonPracticeLab key={tag} tagCode={tag} tenses={${JSON.stringify(tenses)}}/><div id="lesson-practice">Kiểm chứng</div></main>}createRoot(document.getElementById("root")!).render(<App/>);`,[shim]);browser=await launchTestChromium();
 },30000);
 afterAll(async()=>{await browser?.close()});
 it.each([360,768,1280])("opens all sixteen topic activities at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[],requests:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r.url()));
   await p.route("http://textbook.test/",route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Interactive Textbook</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://textbook.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const select=p.getByLabel("Topic");await select.waitFor();
   const nav=p.getByRole("navigation",{name:"Các bước học tương tác"});
   expect(await nav.getByRole("link").count()).toBe(5);
   for(const link of await nav.getByRole("link").all()){const href=await link.getAttribute("href");expect(await p.locator(href!).count()).toBe(1);}
   for(const tag of tags){
    await select.selectOption(tag);
    const lab=p.getByRole("region",{name:"Vận dụng tương tác"}),open=lab.getByRole("button",{name:"Mở thực hành tương tác"});
    expect(await open.getAttribute("aria-expanded")).toBe("false");await open.focus();await open.press("Enter");
    const switcher=lab.getByRole("group",{name:"Chọn loại thực hành"});
    if(await switcher.count()){
     expect(await switcher.getByRole("button",{name:"Quan sát mô phỏng"}).getAttribute("aria-pressed")).toBe("true");
     expect(await lab.getByRole("group",{name:"Chọn cấu trúc phù hợp"}).count()).toBe(0);
     await switcher.getByRole("button",{name:"Bài tương tác bổ sung"}).press("Enter");
     expect(await switcher.getByRole("button",{name:"Bài tương tác bổ sung"}).getAttribute("aria-pressed")).toBe("true");
     for(const name of ["Phòng thí nghiệm giới từ không gian","Quan sát chuyển đổi chủ động – bị động","Sắc thái trong tình huống công sở","Word Factory · Xưởng tạo từ","Clause Builder · Xưởng mệnh đề","Comparison Simulator · Mô phỏng so sánh"])expect(await lab.getByRole("region",{name,exact:true}).count()).toBe(0);
    }
    if(tag in CONTRAST_PROMPTS){
     const opts=lab.getByRole("group",{name:"Chọn cấu trúc phù hợp"}).getByRole("button");
     await opts.nth(1).click();await lab.getByRole("status").getByText("Chưa phù hợp. Thử lựa chọn còn lại.").waitFor();
     await opts.nth(0).click();await lab.getByRole("status").getByText("Chính xác!").waitFor();
     await lab.getByRole("button",{name:"Tình huống tiếp"}).click();await opts.nth(1).click();await lab.getByRole("status").getByText("Chính xác!").waitFor();
    }else if(tag==="tenses"){await lab.getByRole("slider").fill("0");await lab.getByRole("heading",{name:"Quá khứ đơn",exact:true}).waitFor();}
    else if(tag==="passive_voice"){expect(await lab.getByRole("button",{name:"Bị động",exact:true}).getAttribute("aria-pressed")).toBe("true");}
    else if(tag==="word_form"){await lab.getByRole("button",{name:"success",exact:true}).click();await lab.getByRole("status").getByText("Chính xác!").waitFor();}
    else {await lab.getByRole("button",{name:"Loại 3 · Trái quá khứ",exact:true}).click();await lab.getByText("we would have noticed the error.",{exact:true}).waitFor();}
    expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    if(["tenses","passive_voice","word_form","conditionals","inversion"].includes(tag)){
     const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
     expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
    }
    await lab.getByRole("button",{name:"Thu gọn thực hành"}).click();expect(await lab.locator("#lesson-lab-content").isVisible()).toBe(false);
   }
   expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r)&&r!=="http://textbook.test/")).toEqual([]);
   expect(await p.evaluate(()=>localStorage.length)).toBe(0);
  }finally{await ctx.close()}
 },90000);
});

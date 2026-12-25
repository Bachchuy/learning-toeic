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
import {CONTEXT_PASSAGES} from "../src/data/contextual-reading";
import {readingProjection} from "../src/core/contextual-reading";
const require=createRequire(import.meta.url);
const shim:Plugin={name:"confusable",setup(b){
 b.onResolve({filter:/^next\/link$|^\.\.\/contextual-reading-actions$/},a=>({path:a.path,namespace:"confusable"}));
 b.onLoad({filter:/.*/,namespace:"confusable"},a=>({loader:"tsx",resolveDir:process.cwd(),contents:a.path==="next/link"?'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}':`export async function gradeContextualReadingAction(group,id,choice){window.calls.push({group,id,choice});if(window.calls.length===1)return {ok:false,error:"Lỗi giả lập"};const answer=id==="de-1"?"Inform":"Move the time limit later";return {ok:true,feedback:{correct:choice===answer,answer,reason:"Giải thích giả lập",evidence:id==="de-1"?"Please notify the sales team of the change before noon today.":"We cannot extend the deadline for the customer orders"}};}`}));
}};
const {lesson,prompts}=readingProjection(CONTEXT_PASSAGES[0]);
const words=CONTEXT_PASSAGES[0].words;
describe("V05D reading",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
 const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
 const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
 css=compiled.build(scanner.scan());
 script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {ContextualReadingPractice} from "./src/features/vocab/components/contextual-reading-practice";window.calls=[];createRoot(document.getElementById("root")!).render(<main><ContextualReadingPractice lesson={${JSON.stringify(lesson)}} prompts={${JSON.stringify(prompts)}} words={${JSON.stringify(words)}}/></main>);`,[shim]);browser=await launchTestChromium();
 },60000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("preserves passage and gates feedback at %dpx",async width=>{
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
 const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("http://contextual-reading.test/",r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Contextual reading</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://contextual-reading.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
 const audit=async()=>{expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>v.id)).toEqual([]);};
 const capture=async(name:string)=>{if(!captureQaEnabled())return;const dir=path.resolve("docs/qa/contextual-reading");fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:path.join(dir,name+"-"+width+".jpg"),type:"jpeg",quality:70});};
 await p.getByRole("heading",{name:"A revised delivery date"}).waitFor();
 if(width===360){const question=await p.getByRole("heading",{name:/Câu 1\//}).boundingBox();expect(question).not.toBeNull();expect(question!.y).toBeLessThan(900);}
 expect(await p.getByRole("article",{name:"Văn bản"}).isVisible()).toBe(true);
 expect(await p.getByRole("button",{name:"Kiểm tra",exact:true}).isDisabled()).toBe(true);
 expect(await p.getByText("Bằng chứng trong văn bản",{exact:true}).count()).toBe(0);
 expect(await p.getByText("Từ vựng trong văn bản",{exact:true}).count()).toBe(0);await audit();await capture("question");
 await p.getByRole("radio",{name:"Inform",exact:true}).check();await p.getByRole("button",{name:"Kiểm tra",exact:true}).click();await p.getByRole("alert").waitFor();
 await p.getByRole("button",{name:"Kiểm tra",exact:true}).click();await p.getByText("Chính xác",{exact:true}).waitFor();
 expect(await p.locator("blockquote").textContent()).toBe("Please notify the sales team of the change before noon today.");
 expect(await p.getByRole("radio",{name:"Pay",exact:true}).isDisabled()).toBe(true);await audit();await capture("feedback");
 await p.getByRole("button",{name:"Câu tiếp theo"}).click();expect(await p.getByRole("article",{name:"Văn bản"}).isVisible()).toBe(true);
 await p.getByRole("radio",{name:"Cancel an order",exact:true}).check();await p.getByRole("button",{name:"Kiểm tra",exact:true}).click();await p.getByText("Chưa chính xác",{exact:true}).waitFor();
 await p.getByRole("button",{name:"Xem tổng kết"}).click();await p.getByRole("heading",{name:"Hoàn thành bài đọc"}).waitFor();expect(await p.getByText("1/2",{exact:true}).isVisible()).toBe(true);
 expect(await p.getByText("Từ vựng trong văn bản",{exact:true}).isVisible()).toBe(true);await audit();await capture("summary");expect(errors).toEqual([]);
 }finally{await ctx.close()}
 },90000);
});

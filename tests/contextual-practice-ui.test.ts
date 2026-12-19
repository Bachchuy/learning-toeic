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
const require=createRequire(import.meta.url);
const shim:Plugin={name:"contextual",setup(b){
 b.onResolve({filter:/^next\/link$|^\.\.\/contextual-actions$/},a=>({path:a.path,namespace:"contextual"}));
 b.onLoad({filter:/.*/,namespace:"contextual"},a=>({loader:"tsx",resolveDir:process.cwd(),contents:a.path==="next/link"?'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}':`export async function gradeContextualAction(deck,id,answer){window.calls.push({deck,id,answer});if(answer==="network")return {ok:false,error:"Lỗi giả lập"};const target=id===0?"hotel":"contract";return {ok:true,feedback:{correct:answer.toLowerCase()===target,target,sentence:id===0?"We booked a hotel.":"Please sign the contract.",translation:id===0?"Chúng tôi đặt khách sạn.":"Vui lòng ký hợp đồng."}};}`}));
}};
const prompts=[{id:0,before:"We booked a ",after:".",meaning:"Khách sạn",pos:"n."},{id:1,before:"Please sign the ",after:".",meaning:"Hợp đồng",pos:"n."}];
describe("V05A contextual practice",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
 const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
 const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
 css=compiled.build(scanner.scan());
 script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {ContextualPractice} from "./src/features/vocab/components/contextual-practice";window.calls=[];const root=createRoot(document.getElementById("root")!);window.mount=(empty)=>root.render(<main><ContextualPractice key={String(empty)} prompts={empty?[]:${JSON.stringify(prompts)}} deckId="essential-600" sourceName="Thư viện" topic="Travel" page={1} pages={2} nextHref="/vocab/contextual?start=1&page=2"/></main>);window.mount(false);`,[shim]);browser=await launchTestChromium();
 },60000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("gates feedback and supports retry after network error at %dpx",async width=>{
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
 const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("http://contextual.test/",r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Contextual practice</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://contextual.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
 const audit=async()=>{expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>v.id)).toEqual([]);};
 const capture=async(name:string)=>{if(!captureQaEnabled())return;const dir=path.resolve("docs/qa/contextual");fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:path.join(dir,name+"-"+width+".jpg"),type:"jpeg",quality:65});};
 await p.getByRole("heading",{name:"Điền từ trong ngữ cảnh"}).waitFor();
 expect(await p.getByText("hotel",{exact:true}).count()).toBe(0);
 expect(await p.getByText("Chúng tôi đặt khách sạn.",{exact:true}).count()).toBe(0);
 expect(await p.getByRole("button",{name:"Kiểm tra",exact:true}).isDisabled()).toBe(true);await audit();await capture("prompt");
 const input=p.getByLabel("Từ còn thiếu");await input.fill("network");await input.press("Enter");await p.getByRole("alert").waitFor();
 await input.fill("hotel");await input.press("Enter");await p.getByText("✓ Khớp từ mục tiêu",{exact:true}).waitFor();await audit();await capture("feedback");
 await p.getByRole("button",{name:"Câu tiếp theo"}).click();expect(await p.getByText("contract",{exact:true}).count()).toBe(0);
 await p.getByRole("button",{name:"Chưa nhớ · xem đáp án"}).click();await p.getByText("Chưa khớp từ mục tiêu",{exact:true}).waitFor();
 await p.getByRole("button",{name:"Xem tổng kết"}).click();await p.getByRole("heading",{name:"Hoàn thành bài luyện"}).waitFor();expect(await p.getByText("1/2",{exact:true}).isVisible()).toBe(true);expect(await p.getByRole("link",{name:"Luyện nhóm tiếp theo"}).getAttribute("href")).toContain("page=2");await audit();await capture("summary");
 await p.evaluate(()=>(window as unknown as {mount:(empty:boolean)=>void}).mount(true));await p.getByRole("heading",{name:"Chưa có câu phù hợp"}).waitFor();await audit();
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
 },90000);
});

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
const shim:Plugin={name:"collocations",setup(b){
 b.onResolve({filter:/^next\/link$/},a=>({path:a.path,namespace:"collocations"}));
 b.onLoad({filter:/.*/,namespace:"collocations"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}'}));
}};
const cards=[{id:"0:0",keyword:"contract",meaning:"Hợp đồng",topic:"Contracts",phrase:"sign a contract",before:"",target:"sign a",after:" contract",example:"Please sign a contract.",translation:"Vui lòng ký hợp đồng."},{id:"1:0",keyword:"deadline",meaning:"Hạn chót",topic:"Contracts",phrase:"meet a deadline",before:"",target:"meet a",after:" deadline"},{id:"1:1",keyword:"deadline",meaning:"Hạn chót",topic:"Contracts",phrase:"extend a deadline",before:"",target:"extend a",after:" deadline"}];
describe("V05B collocation practice",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
 const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
 const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
 css=compiled.build(scanner.scan());
 script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {CollocationPractice} from "./src/features/vocab/components/collocation-practice";const root=createRoot(document.getElementById("root")!);window.mount=(empty)=>root.render(<main><CollocationPractice key={String(empty)} cards={empty?[]:${JSON.stringify(cards)}} topic="Contracts" page={1} pages={2} nextHref="/vocab/collocations?start=1&page=2"/></main>);window.mount(false);`,[shim]);browser=await launchTestChromium();
 },60000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("teaches source phrases before reconstruction at %dpx",async width=>{
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
 const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("http://collocations.test/",r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Collocations</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://collocations.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
 const audit=async()=>{expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>v.id)).toEqual([]);};
 const capture=async(name:string)=>{if(!captureQaEnabled())return;const dir=path.resolve("docs/qa/collocations");fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:path.join(dir,name+"-"+width+".jpg"),type:"jpeg",quality:65});};
 await p.getByRole("heading",{name:"Luyện cụm từ thường gặp"}).waitFor();
 expect(await p.getByText("Please sign a contract.",{exact:true}).isVisible()).toBe(true);await audit();await capture("learn");
 await p.getByRole("button",{name:"Cụm tiếp theo"}).click();expect(await p.getByText(/Thư viện chưa có câu ví dụ/).first().isVisible()).toBe(true);expect(await p.getByText(/Có 2 cách kết hợp/).isVisible()).toBe(true);
 await p.getByRole("button",{name:"Bắt đầu khôi phục"}).click();
 expect(await p.getByText("meet a deadline",{exact:true}).count()).toBe(0);
 expect(await p.getByRole("button",{name:"Kiểm tra",exact:true}).isDisabled()).toBe(true);await audit();await capture("recall");
 const input=p.getByLabel("Phần còn thiếu");await input.fill("extend a");await input.press("Enter");await p.getByText("✓ Khớp cụm đã học",{exact:true}).waitFor();await audit();
 await p.getByRole("button",{name:"Cụm tiếp theo"}).click();
 expect(await p.getByText("Please sign a contract.",{exact:true}).count()).toBe(0);
 await p.getByRole("button",{name:"Chưa nhớ · xem cụm từ"}).click();await p.getByText("Chưa khớp cụm đã học",{exact:true}).waitFor();await audit();await capture("feedback");
 await p.getByRole("button",{name:"Xem tổng kết"}).click();await p.getByRole("heading",{name:"Hoàn thành bài luyện"}).waitFor();expect(await p.getByText("1/2",{exact:true}).isVisible()).toBe(true);await audit();await capture("summary");
 expect(await p.getByRole("link",{name:"Học nhóm tiếp theo"}).getAttribute("href")).toContain("page=2");
 await p.evaluate(()=>(window as unknown as {mount:(empty:boolean)=>void}).mount(true));await p.getByRole("heading",{name:"Chưa có cụm từ phù hợp"}).waitFor();await audit();expect(errors).toEqual([]);
 }finally{await ctx.close()}
 },90000);
});

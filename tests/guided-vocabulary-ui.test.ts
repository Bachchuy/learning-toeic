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
const shim:Plugin={name:"guided-vocabulary",setup(b){
 b.onResolve({filter:/^next\/link$/},a=>({path:a.path,namespace:"guided"}));
 b.onLoad({filter:/.*/,namespace:"guided"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}'}));
}};
const words=[{id:"1",word:"hotel",meaning:"Khách sạn",topic:"Travel",pos:"n.",phonetic:"/hoʊˈtɛl/",example:"We booked a hotel.",translation:"Chúng tôi đặt khách sạn.",metadata:{collocations:["book a hotel","hotel room"],word_family:[{word:"hotelier",pos:"n.",meaning_vi:"chủ khách sạn"}],usage_note:"Dùng với book khi đặt phòng."}},{id:"2",word:"contract",meaning:"Hợp đồng",topic:"Travel",pos:"n."}];
describe("V03 guided vocabulary browser",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
 const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
 const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
 css=compiled.build(scanner.scan());
 script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {GuidedSetup,GuidedVocabulary} from "./src/features/vocab/components/guided-vocabulary";const root=createRoot(document.getElementById("root")!);window.mount=(i)=>root.render(<main className="mx-auto max-w-5xl px-3">{i===0||i===5||i===6?<GuidedSetup key={i} userId={i===5?"account-a":i===6?"account-b":undefined} sources={[{id:"saved",name:"Sổ",topics:[]},{id:"library",name:"Thư viện",topics:[{name:"Travel",count:2}]}]} initialSource="saved" initialTopic="" initialSize={5}/>:<GuidedVocabulary key={i} words={i===2?[]:${JSON.stringify(words)}} sourceName="Thư viện" preview persistence={i>=3?{userId:i===4?"account-b":"account-a",href:"/vocab/guided?start=1&source=library&topic=Travel&size=5&page=1",fingerprint:"a".repeat(64)}:undefined}/>}</main>);window.mount(0);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("teaches before recall and preserves usable layout at %dpx",async width=>{
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
 const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
 await p.route("http://guided.test/",r=>r.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Guided vocabulary</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://guided.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
 const audit=async(name:string)=>{expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),name).toBe(true);const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),name).toEqual([]);};
 const capture=async(name:string)=>{if(!captureQaEnabled())return;const dir=path.resolve("docs/qa/guided-vocabulary");fs.mkdirSync(dir,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(dir,`${name}-${width}.jpg`),type:"jpeg",quality:70});};
 const mount=async(i:number)=>p.evaluate(i=>(window as unknown as {mount:(i:number)=>void}).mount(i),i);
 await p.getByRole("heading",{name:"Học từ mới",exact:true}).waitFor();
 expect(await p.getByRole("button",{name:"Bắt đầu học"}).isDisabled()).toBe(true);
 await p.getByLabel("Nguồn học").selectOption("library");await p.getByLabel("Chủ đề").selectOption("Travel");await p.getByRole("radio",{name:"10 từ"}).check();
 expect(await p.getByRole("button",{name:"Bắt đầu học"}).isEnabled()).toBe(true);await audit("setup");await capture("setup");
 await mount(1);await p.getByRole("heading",{name:"hotel",exact:true}).waitFor();expect(await p.locator("mark").allTextContents()).toEqual(["hotel"]);expect(await p.getByRole("region",{name:"Cụm từ thường gặp"}).count()).toBe(1);await p.getByText("Họ từ · 1 mục").click();expect(await p.getByText("hotelier",{exact:true}).isVisible()).toBe(true);await audit("learn");await capture("learn");
 await p.getByRole("button",{name:"Từ tiếp theo"}).click();await p.getByRole("button",{name:"Bắt đầu nhớ nghĩa"}).click();
 expect(await p.getByText("Khách sạn",{exact:true}).count()).toBe(0);expect(await p.getByText("contract",{exact:true}).count()).toBe(1);
 await p.getByRole("button",{name:"Hiện nghĩa"}).click();await p.getByRole("button",{name:"Đã nhớ"}).click();
 await p.getByRole("button",{name:"Hiện nghĩa"}).click();await p.getByRole("button",{name:"Chưa nhớ"}).click();
 await p.getByRole("heading",{name:"Gõ từ tiếng Anh"}).waitFor();expect(await p.getByText("hotel",{exact:true}).count()).toBe(0);await audit("recall");await capture("recall");
 await p.getByLabel("Câu trả lời của bạn").fill("contract");await p.getByRole("button",{name:"Kiểm tra"}).click();await p.getByText("Gõ đúng từ mục tiêu").waitFor();
 await p.getByRole("button",{name:"Tiếp tục"}).click();await p.getByRole("button",{name:"Chưa nhớ"}).click();expect(await p.getByText(/Bạn trả lời: Chưa nhớ/).isVisible()).toBe(true);expect(await p.locator("mark").allTextContents()).toEqual(["hotel"]);await audit("feedback");await capture("feedback");await p.getByRole("button",{name:"Xem tổng kết"}).click();
 await p.getByRole("heading",{name:"Hoàn thành buổi học"}).waitFor();expect(await p.getByText("1/2",{exact:true}).count()).toBe(1);await audit("summary");await capture("summary");
 await p.getByRole("button",{name:"Luyện lại 1 từ chưa gõ đúng"}).click();await p.getByRole("heading",{name:"Luyện lại từ chưa nhớ"}).waitFor();expect(await p.getByText("Khách sạn",{exact:true}).count()).toBe(1);expect(await p.getByText("hotel",{exact:true}).count()).toBe(0);await audit("retry");
 await p.getByLabel("Câu trả lời của bạn").fill("hotel");await p.getByRole("button",{name:"Kiểm tra"}).click();await p.getByRole("button",{name:"Xem tổng kết"}).click();await p.getByRole("heading",{name:"Hoàn thành buổi học"}).waitFor();
 expect(await p.getByText("1/2",{exact:true}).count()).toBe(1);expect(await p.getByText(/Luyện lại: 1\/1 từ gõ đúng/).count()).toBe(1);await audit("retry-summary");await capture("retry-summary");
 await mount(2);await p.getByRole("heading",{name:"Không có từ phù hợp"}).waitFor();await audit("empty");
 await mount(3);await p.getByRole("heading",{name:"hotel",exact:true}).waitFor();
 await p.getByRole("button",{name:"Từ tiếp theo"}).click();await p.getByRole("heading",{name:"contract",exact:true}).waitFor();
 await mount(5);await p.getByRole("link",{name:"Tiếp tục phiên đang dở"}).waitFor();await audit("resume");await capture("resume");
 await mount(6);await p.getByRole("heading",{name:"Học từ mới",exact:true}).waitFor();expect(await p.getByRole("link",{name:"Tiếp tục phiên đang dở"}).count()).toBe(0);
 await p.reload();await p.addStyleTag({content:css});await p.addScriptTag({content:script});await mount(3);await p.getByRole("heading",{name:"contract",exact:true}).waitFor();expect(await p.getByText(/Đã khôi phục tiến độ/).count()).toBe(1);
 await p.getByRole("button",{name:"Bắt đầu nhớ nghĩa"}).click();
 for(let i=0;i<2;i++){await p.getByRole("button",{name:"Hiện nghĩa"}).click();await p.getByRole("button",{name:"Đã nhớ"}).click();}
 await p.getByLabel("Câu trả lời của bạn").fill("private test answer");await p.getByRole("button",{name:"Kiểm tra"}).click();
 expect(await p.evaluate(()=>localStorage.getItem("toeic_guided_v1:user:account-a"))).not.toContain("private test answer");
 await mount(4);await p.getByRole("heading",{name:"hotel",exact:true}).waitFor();await mount(3);await p.getByText("Không lưu nội dung đã gõ").waitFor();
 await p.getByRole("button",{name:"Tiếp tục",exact:true}).click();await p.getByRole("button",{name:"Chưa nhớ"}).click();await p.getByRole("button",{name:"Xem tổng kết"}).click();
 await mount(5);await p.getByText("Nhóm đã hoàn thành gần đây (1)").click();expect(await p.getByText("Gõ đúng lượt đầu: 0/2").isVisible()).toBe(true);await audit("history");await capture("history");
 await p.getByRole("button",{name:"Xóa tiến độ trên thiết bị"}).click();await p.getByRole("button",{name:"Xác nhận xóa"}).click();expect(await p.evaluate(()=>localStorage.getItem("toeic_guided_v1:user:account-a"))).toBeNull();
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
 },90000);
});
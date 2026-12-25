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
import {buildActivityDays} from "@/core/learning-analytics";
import {ROADMAP_STEPS} from "@/core/roadmap";
const require=createRequire(import.meta.url);
const topics=ROADMAP_STEPS.map((s,i)=>({tagId:i+1,tagCode:s.tagCode,nameVi:"Chủ điểm "+s.tagCode,totalAttempts:i===0?10:0,correctAttempts:i===0?4:0,windowTotal:i===0?10:0,windowCorrect:i===0?4:0,masteryPercentage:i===0?30:0,masteryLabel:i===0?"needs_review":"insufficient",badgeInfo:{barClass:"bg-blue-600"}}));
const shim:Plugin={name:"exam-stats-offline",setup(b){b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"exam-fixture"}));b.onResolve({filter:/^\.\.\/actions$/},a=>a.importer.includes("exam-simulator")?{path:"actions",namespace:"exam-fixture"}:undefined);b.onLoad({filter:/.*/,namespace:"exam-fixture"},a=>({loader:"tsx",resolveDir:process.cwd(),contents:a.path==="link"?'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}':'export async function submitReadingExamAction(payload){window.submissions.push(payload);if(window.holdSubmit)await new Promise(resolve=>window.releaseSubmit=resolve);return {success:false,error:"Fixture: chưa lưu"}};export const submitListeningExamAction=submitReadingExamAction;'}));}};
describe("P5 focused exam and analytics",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {StatsView} from "./src/features/stats/components/stats-view";import {ExamListView} from "./src/features/exam/components/exam-list-view";import {ReadingExamSimulator} from "./src/features/exam/components/reading-exam-simulator";import {ListeningExamSimulator} from "./src/features/exam/components/listening-exam-simulator";
const topics=${JSON.stringify(topics)},days=${JSON.stringify(buildActivityDays([{answered_at:"2026-12-11T03:00:00Z",is_correct:true}],[],new Date("2026-12-11T05:00:00Z")))};
const base={examSetId:"fixture",slug:"fixture",title:"Practice fixture",description:"Synthetic practice",durationMinutes:75,totalQuestions:2};
const read={...base,questions:[{id:"r1",questionNumber:101,part:5,stem:"Select the correct word.",options:["A word","B word","C word","D word"]},{id:"r2",questionNumber:102,part:7,stem:"When is the deadline?",options:["Friday","Monday","Tuesday","Sunday"],passageContent:"Please submit the application by Friday."}]};
const listen={...base,durationMinutes:45,groups:[],questions:[{id:"l1",questionNumber:1,part:2,stem:"When is the meeting?",options:["At noon","Yesterday","Yes"]},{id:"l2",questionNumber:2,part:2,stem:"Where is the meeting?",options:["In the office","At noon","Yes"]}]};
window.submissions=[];const root=createRoot(document.getElementById("root")!);window.mount=(i)=>root.render(<div key={i} className="mx-auto max-w-7xl">{i===0?<StatsView stats={{group1Sufficient:[topics[0]],group2Insufficient:topics.slice(1),weakestTopic:topics[0],totalAttempts:10,totalCorrect:4,overallAccuracy:40}} dailyActivity={{days}} streak={{streakDays:1,hasStudiedToday:true}} reviewAnalytics={{total:12,dueNow:3,nextSevenDays:4}} examAnalytics={{exams:[{id:"e1",date:"2026-12-11",title:"Fixture exam",mode:"reading",readingScore:300,listeningScore:null,parts:[{part:5,correct:20,total:30}]}]}}/>:i===1?<ExamListView exams={[{id:"fixture",slug:"fixture",title:"Practice fixture",description:"Synthetic exam",exam_type:"reading",target_score:650,duration_minutes:75,total_questions:100,parts_summary:{part5:30,part6:16,part7:54,totalReading:100}}]}/>:i===2?<ReadingExamSimulator examData={read}/>:i===3||i===5?<ListeningExamSimulator examData={i===5?{...listen,durationMinutes:0.05}:listen}/>:<StatsView stats={{group1Sufficient:[],group2Insufficient:topics.map(t=>({...t,windowTotal:0,masteryLabel:"insufficient"})),weakestTopic:null,totalAttempts:0,totalCorrect:0,overallAccuracy:0}} dailyActivity={{days:[],error:"Chưa tải hoạt động"}} streak={{streakDays:0,hasStudiedToday:false,error:"Chưa tải streak"}} reviewAnalytics={{total:null,dueNow:null,nextSevenDays:null,error:"Chưa tải FSRS"}} examAnalytics={{exams:[]}}/>}</div>);window.mount(0);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("keeps exam and diagnostic interactions at %dpx",async width=>{
 const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
 const page=await ctx.newPage(),errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));
 await page.setContent('<html lang="vi"><head><title>P5</title></head><body><div id="root"></div></body></html>');await page.addStyleTag({content:css});await page.addScriptTag({content:script});
 const mount=async(i:number)=>page.evaluate(i=>(window as unknown as {mount:(i:number)=>void}).mount(i),i);
 const audit=async(name:string)=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);const a=await new AxeBuilder({page}).include("#root").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),name).toEqual([]);if(captureQaEnabled()){const dir=path.resolve("docs/qa/focused-exam-stats");fs.mkdirSync(dir,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(dir,`${name}-${width}.jpg`),type:"jpeg",quality:60});}};
 await page.getByRole("heading",{name:"Thống kê học tập"}).waitFor();
 const detail=page.getByRole("region",{name:"Chi tiết chủ điểm"});
 expect(await detail.getByRole("link",{name:"Xem lý thuyết"}).getAttribute("href")).toBe("/learn/"+topics[0].tagCode);
 await audit("stats");
 const map=page.getByText("Xem bản đồ 16 chủ điểm",{exact:true});await map.press("Enter");const buttons=page.getByRole("group",{name:"Chọn chủ điểm phân tích"}).getByRole("button");expect(await buttons.count()).toBe(16);await buttons.nth(1).click();expect(await detail.innerText()).toContain("Cần thêm 5 lượt");await audit("stats-map");
 await mount(4);await page.getByText("Chưa xác định điểm yếu.",{exact:false}).waitFor();await audit("stats-empty");
 await mount(1);await page.getByRole("heading",{name:"Thi thử TOEIC",exact:true}).waitFor();expect(await page.getByText("Đề 1",{exact:true}).isVisible()).toBe(true);expect(await page.getByText("Đã thẩm định",{exact:true}).count()).toBe(0);expect(await page.getByText("Tự biên soạn",{exact:true}).isVisible()).toBe(true);expect(await page.getByRole("link",{name:/Thi Reading/}).getAttribute("href")).toBe("/exam/fixture");expect(await page.getByRole("link",{name:/Thi Listening/}).getAttribute("href")).toBe("/exam/fixture/listening");await audit("catalogue");
 for(const i of [2,3]){
 await mount(i);await page.getByRole("button",{name:"Nộp bài",exact:true}).waitFor();
 const palette=page.getByRole("button",{name:/Bảng câu hỏi ·/});
 if(width<1280){expect(await palette.getAttribute("aria-expanded")).toBe("false");await palette.press("Enter");}
 const panel=page.locator(i===2?"#exam-palette":"#listening-palette");await panel.getByRole("button",{name:i===2?/Câu 102, chưa làm/:/Câu 2, chưa làm/}).click();
 if(width<1280)expect(await palette.getAttribute("aria-expanded")).toBe("false");
 await page.getByRole("button",{name:i===2?/A Friday/:/A Phương án A/}).click();
 await page.getByRole("button",{name:i===2?"Đánh dấu (F)":"Gắn cờ",exact:true}).click();
 expect(await page.getByRole("button",{name:"Nộp bài",exact:true}).evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe("rgb(255, 255, 255)");
 await audit(i===2?"reading":"listening");
 await page.getByRole("button",{name:"Nộp bài",exact:true}).click();
 const dialog=page.getByRole("dialog",{name:"Xác nhận nộp bài thi?"});await dialog.waitFor();await page.keyboard.press("Escape");expect(await dialog.isVisible()).toBe(false);
 await page.getByRole("button",{name:"Nộp bài",exact:true}).click();await dialog.waitFor();expect(await dialog.getByRole("button",{name:"Xác nhận nộp bài",exact:true}).evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe("rgb(255, 255, 255)");await audit(i===2?"reading-submit":"listening-submit");await dialog.getByRole("button",{name:"Xác nhận nộp bài",exact:true}).click();await page.getByRole("alert").getByText("Fixture: chưa lưu").waitFor();
 const submissions=await page.evaluate(()=>(window as unknown as {submissions:{userAnswers:Record<string,number>}[]}).submissions);expect(submissions.at(-1)?.userAnswers).toEqual(i===2?{r2:0}:{l2:0});
 }
 expect(errors).toEqual([]);
 }finally{await ctx.close()}
 },90000);
 it("guards concurrent manual submission and closes confirmation on timeout",async()=>{
 const ctx=await browser.newContext({viewport:{width:768,height:900}});try{
 const page=await ctx.newPage();
 await page.clock.install();
 await page.setContent('<html lang="vi"><head><title>Race</title></head><body><div id="root"></div></body></html>');await page.addStyleTag({content:css});await page.addScriptTag({content:script});
 await page.evaluate(()=>{const w=window as unknown as {mount:(i:number)=>void;holdSubmit:boolean};w.holdSubmit=true;w.mount(5);});
 await page.getByRole("button",{name:/A Phương án A/}).click();
 await page.getByRole("button",{name:"Nộp bài",exact:true}).click();
 const dialog=page.getByRole("dialog");await dialog.waitFor();
 await dialog.getByRole("button",{name:"Xác nhận nộp bài"}).evaluate(el=>{(el as HTMLButtonElement).click();(el as HTMLButtonElement).click();});
 const count=()=>page.evaluate(()=>(window as unknown as {submissions:unknown[]}).submissions.length);
 expect(await count()).toBe(1);
 await page.clock.runFor(5000);expect(await count()).toBe(1);
 await page.evaluate(()=>(window as unknown as {releaseSubmit:()=>void}).releaseSubmit());await page.getByRole("alert").waitFor();
 await page.evaluate(()=>{const w=window as unknown as {mount:(i:number)=>void};w.mount(3);w.mount(5);});
 // Explicit remount in distinct commits ensures timer reset.
 await page.evaluate(()=>(window as unknown as {mount:(i:number)=>void}).mount(3));
 await page.getByRole("button",{name:"Nộp bài",exact:true}).waitFor();
 await page.evaluate(()=>(window as unknown as {mount:(i:number)=>void}).mount(5));
 await page.getByRole("button",{name:/A Phương án A/}).click();
 await page.getByRole("button",{name:"Nộp bài",exact:true}).click();await dialog.waitFor();
 await page.clock.runFor(4000);await expect.poll(count).toBe(2);expect(await dialog.isVisible()).toBe(false);
 expect(await page.evaluate(()=>(window as unknown as {submissions:{userAnswers:Record<string,number>;timeSpentSeconds:number}[]}).submissions.at(-1))).toMatchObject({userAnswers:{l1:0},timeSpentSeconds:3});
 await page.evaluate(()=>(window as unknown as {releaseSubmit:()=>void}).releaseSubmit());await page.getByRole("alert").waitFor();
 await page.getByRole("button",{name:"Nộp bài",exact:true}).click();await dialog.getByRole("button",{name:"Xác nhận nộp bài"}).click();await expect.poll(count).toBe(3);
 await page.evaluate(()=>(window as unknown as {releaseSubmit:()=>void}).releaseSubmit());await page.getByRole("alert").waitFor();
 }finally{await ctx.close();}
 },45000);

});

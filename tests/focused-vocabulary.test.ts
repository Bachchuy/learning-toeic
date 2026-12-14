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
import {resolveVocabScene} from "@/features/vocab/lib/vocab-asset-catalog";
import type {ReviewCardItem} from "@/features/review/types";
import type {VocabEntry} from "@/features/vocab/types";
const require=createRequire(import.meta.url);
const base={id:"card-1",vocab_entry_id:"word-1",user_id:"fixture",word:"hotel",lemma:"hotel",meaning:"Tòa nhà khách sạn",context_sentence:"We booked a hotel.",context_translation:"Chúng tôi đã đặt khách sạn.",part_of_speech:"noun",state:2,stability:3,difficulty:5,due:"2020-01-01T00:00:00Z",reps:2,lapses:0,previews:[1,2,3,4].map((rating,i)=>({rating:rating as 1|2|3|4,ratingLabel:["Lại","Khó","Tốt","Dễ"][i],intervalText:["1 phút","1 ngày","3 ngày","7 ngày"][i],due:new Date("2030-01-01")}))} satisfies ReviewCardItem;
const entry:VocabEntry={...base,id:"word-1",source_question_id:null,created_at:base.due,card:{...base,id:"card-1"}};
const shim:Plugin={name:"focused-vocabulary",setup(b){
 b.onResolve({filter:/^next\/(link|navigation)$/},a=>({path:a.path,namespace:"focus"}));
 b.onResolve({filter:/^\.\.\/actions$/},a=>a.importer.includes("review-view")?{path:"review-actions",namespace:"focus"}:undefined);
 b.onResolve({filter:/^@\/features\/(vocab|dictionary)\/actions$/},a=>({path:a.path,namespace:"focus"}));
 b.onLoad({filter:/.*/,namespace:"focus"},a=>({loader:"tsx",resolveDir:process.cwd(),contents:a.path==="next/link"?'export default function Link({href,children,prefetch,...rest}:{href:string;children:React.ReactNode;prefetch?:boolean}){return <a href={href} {...rest}>{children}</a>}':a.path==="next/navigation"?'export function useRouter(){return {push:(url)=>window.lastRoute=url,refresh:()=>{}}}':a.path==="review-actions"?'export async function submitCardRatingAction(id,rating){window.ratings.push({id,rating});return {success:true,isShortTermLearningStep:rating===1,nextDue:"2030-01-01T00:00:00Z"}};export async function getReviewCardsAction(){return {cards:[]}}':a.path.includes("dictionary")?'export async function lookupWordAction(){return {success:false}}':'export const updateVocabMeaningAction=async()=>({success:false});export const deleteVocabAction=updateVocabMeaningAction;export const importCuratedDeckAction=updateVocabMeaningAction;export const createNotebookAction=updateVocabMeaningAction;export const deleteNotebookAction=updateVocabMeaningAction;export const saveVocabAction=updateVocabMeaningAction;export const saveBatchVocabAction=updateVocabMeaningAction;'}));
}};
describe("P3 focused vocabulary and review",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {VocabListView} from "./src/features/vocab/components/vocab-list-view";import {ReviewView} from "./src/features/review/components/review-view";window.ratings=[];const root=createRoot(document.getElementById("root")!);window.mount=(i)=>root.render(<main className="mx-auto max-w-5xl px-3">{i===0?<VocabListView key={i} initialEntries={${JSON.stringify([entry])}} initialItPreference="false"/>:<ReviewView key={i} initialCards={i===1?${JSON.stringify([base])}:[]} totalCardsCount={i===3?0:1} initialLoadError={i===4?"Lỗi giả lập":undefined} topics={[{name:"Công việc",totalCount:1,dueCount:1,learnedCount:0},{name:"Kinh doanh và quản trị doanh nghiệp",totalCount:2,dueCount:2,learnedCount:0}]} currentTopic="Công việc"/>}</main>);window.mount(0);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("retains notebook routes and focused recall at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[];p.on("pageerror",e=>errors.push(e.message));
   await p.route("http://focus.test/",route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused vocabulary</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://focus.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const mount=async(i:number)=>p.evaluate(i=>(window as unknown as {mount:(i:number)=>void}).mount(i),i);
   const overflow=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   const audit=async(name:string)=>{const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),name).toEqual([]);};
   const capture=async(name:string)=>{const dir=path.resolve("docs/qa/focused-vocabulary");fs.mkdirSync(dir,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(dir,`${name}-${width}.jpg`),type:"jpeg",quality:60});};
   await p.getByRole("heading",{name:"Sổ từ vựng",exact:true}).waitFor();
   expect(await p.getByRole("link",{name:"Ôn 1 thẻ",exact:true}).getAttribute("href")).toBe("/review?limit=1&excludeDeck=it-vocab");
   expect(await p.getByRole("link",{name:/Mở Visual Studio/}).getAttribute("href")).toBe("/vocab/visual");
   await p.getByLabel("Tìm từ trong sổ").fill("hotel");await p.getByText("hotel",{exact:true}).first().waitFor();await overflow();await capture("notebook");await audit("notebook");
   const filters=p.getByText("Lọc và tùy chỉnh danh sách",{exact:true});expect(await filters.locator("..").getAttribute("open")).toBeNull();await filters.press("Enter");await p.getByRole("button",{name:/Danh từ \(1\)/}).click();expect(await p.getByText(/Lọc và tùy chỉnh danh sách · Đang áp dụng/).count()).toBe(1);await overflow();await audit("filters");
   await mount(1);
   const topic=p.getByRole("button",{name:/Chủ đề: Công việc/});await topic.waitFor();
   expect(await p.getByRole("button",{name:"Phím tắt",exact:true}).count()).toBe(1);expect(await topic.getAttribute("aria-expanded")).toBe("false");await topic.press("Enter");await p.getByRole("button",{name:/Kinh doanh và quản trị/}).waitFor();
   await p.getByRole("button",{name:/Kinh doanh và quản trị/}).click();
   expect(await p.evaluate(()=>(window as unknown as {lastRoute:string}).lastRoute)).toContain("topic=");
   expect(await topic.getAttribute("aria-expanded")).toBe("false");
   if(width<1024)await p.getByLabel("Chế độ",{exact:true}).selectOption("flashcard");else await p.getByRole("button",{name:"Flashcard",exact:true}).click();
   const flip=p.getByRole("button",{name:/Lật thẻ xem nghĩa/});await flip.waitFor();
   expect(await p.getByText(base.meaning,{exact:true}).count()).toBe(0);
   await overflow();await capture("front");await audit("front");
   await flip.press("Enter");await p.getByText(base.meaning,{exact:true}).waitFor({timeout:5000});
   expect(resolveVocabScene(base.word,base.meaning)).toBeTruthy();{const art=p.getByText("Xem minh họa nét nghĩa",{exact:true});expect(await art.locator("..").getAttribute("open")).toBeNull();await art.press("Space");await p.getByText(/Minh họa nét nghĩa ·/).waitFor();await art.press("Space");}
   await overflow();await audit("back");await capture("back");
   await p.getByRole("button",{name:/Lại.*1 phút/}).click();await flip.waitFor();
   expect(await p.getByRole("progressbar",{name:"Tiến độ phiên ôn"}).getAttribute("aria-valuenow")).toBe("0");
   await flip.click();await p.getByRole("button",{name:/Tốt.*3 ngày/}).click();
   await p.getByRole("heading",{name:/Hoàn thành chủ đề/}).waitFor();
   expect(await p.evaluate(()=>(window as unknown as {ratings:unknown[]}).ratings)).toEqual([{id:"card-1",rating:1},{id:"card-1",rating:3}]);await overflow();
   await mount(2);await p.getByRole("heading",{name:/không có thẻ đến hạn/}).waitFor();await overflow();
   await mount(3);await p.getByRole("heading",{name:/Chưa có thẻ từ vựng/}).waitFor();await overflow();
   await mount(4);await p.getByRole("heading",{name:"Chưa tải được phiên ôn"}).waitFor();await overflow();
   expect(errors).toEqual([]);
  }finally{await ctx.close()}
 },90000);
});

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { describe,it,expect,beforeAll,afterAll } from "vitest";
import type {Browser} from "@playwright/test";
import type {Plugin} from "esbuild";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import {Scanner} from "@tailwindcss/oxide";
import {bundleBrowserHarness,launchTestChromium} from "./helpers/chromium-react-harness";
import {captureQaEnabled} from "./helpers/qa-capture";
import {resolveVocabScene} from "@/features/vocab/components/vocab-visual";
import essential from "../src/data/curated-decks/essential-600-words.json";
const require=createRequire(import.meta.url);
const plugin:Plugin={name:"visual-study-isolated-adapters",setup(b){
  b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"visual-study"}));
  b.onResolve({filter:/^@\/lib\/audio$/},()=>({path:"audio",namespace:"visual-study"}));
  b.onResolve({filter:/^\.\.\/actions$/},args=>args.importer.replace(/\\/g,"/").endsWith("/reading/components/reading-workspace.tsx")?{path:"reading",namespace:"visual-study"}:undefined);
  b.onLoad({filter:/.*/,namespace:"visual-study"},args=>{
    if(args.path==="link")return {loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}'};
    if(args.path==="audio")return {loader:"ts",contents:"export async function playPronunciation(){};export async function playDualPronunciation(){}"};
    return {loader:"ts",contents:`export async function submitPassageAnswersAction(id,answers){window.submission={id,answers};return {success:true,score:1,total:2,results:[{question_id:"q1",is_correct:true,correct_index:0,user_selected:answers[0].selectedIndex,explanation:{key_clue:"Submit by Friday.",analysis:"Fixture explanation"}},{question_id:"q2",is_correct:false,correct_index:1,user_selected:answers[1].selectedIndex,explanation:{key_clue:"The deadline is Friday.",analysis:"Paraphrased fixture"}}]}}`};
  });
}};
async function buildCss(){
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  return compiled.build(scanner.scan());
}
describe("Curated illustration senses",()=>{
  it("maps only checked senses, not homographs with a different meaning",()=>{
    const mapped=essential.filter(x=>resolveVocabScene(x.word,x.meaning??""));
    expect(mapped).toHaveLength(52);
    expect(resolveVocabScene("train","đào tạo")).toBeUndefined();
    expect(resolveVocabScene("constructor","anything")).toBeUndefined();
  });
});
describe("Visual study V3 real browser",()=>{
  let browser:Browser,css:string,code:string;
  beforeAll(async()=>{
    css=await buildCss();
    code=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {FlashcardModeCard} from "./src/features/review/components/flashcard-mode-card";
      import {ReadingWorkspace} from "./src/features/reading/components/reading-workspace";
      import {GrammarFormula} from "./src/features/learn/components/grammar-formula";
      const root=createRoot(document.getElementById("root")!);
      const card={id:"c",vocab_entry_id:"v",user_id:"synthetic",word:"train",lemma:"train",meaning:"Tàu hỏa",context_sentence:"We love travelling by train.",context_translation:"Chúng tôi thích đi tàu.",part_of_speech:"noun",state:0,stability:0,difficulty:0,due:"2026-12-11T00:00:00Z",reps:0,lapses:0,metadata:{word_family:[{pos:"noun",word:"training",meaning_vi:"fixture"}],collocations:["by train"],image_url:"https://example.invalid/private.png"},previews:[1,2,3,4].map((rating)=>({rating,ratingLabel:["Lỗi","Khó","Tốt","Dễ"][rating-1],intervalText:"1 ngày",due:new Date()}))};
      const passage={id:"p1",part:7,passage_type:"notice",title:"Training notice",context_info:{},content:"Please complete the form. Submit by Friday. Keep a copy.",created_at:"2026-12-11",questions:[0,1].map(i=>({id:"q"+(i+1),part:7,passage_id:"p1",order_in_passage:i+1,stem:"Fixture question "+(i+1),option_a:"Friday",option_b:"Monday",option_c:"Tuesday",option_d:"Thursday",difficulty:1}))};
      const part6={...passage,id:"p6",part:6,title:"Training memo",passage_type:"memo",content:"Please submit the form by [1]. Keep a copy until [2].",questions:passage.questions.map(q=>({...q,part:6,passage_id:"p6"}))};
      window.mountStudy=(mode)=>root.render(<main data-learning-area={mode==="vocab"?"vocabulary":"grammar"} style={{maxWidth:1000,margin:"0 auto",fontFamily:"Arial,sans-serif",padding:12}}><h1>Visual study fixture</h1>{mode==="vocab"?<FlashcardModeCard card={card} onRateCard={r=>{window.rating=r}}/>:mode==="reading"||mode==="part6"?<ReadingWorkspace key={mode} passage={mode==="part6"?part6:passage}/>:<GrammarFormula formula="S + have/has + V3/V-ed"/>}</main>);
    `,[plugin]);browser=await launchTestChromium();
  },30000);
  afterAll(async()=>{await browser?.close()});
  it.each([360,768,1280])("recall, no remote images, grading-gated evidence, formula roles at %dpx",async width=>{
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    const page=await context.newPage(),requests:string[]=[],errors:string[]=[];
    page.on("request",r=>requests.push(r.url()));page.on("pageerror",e=>errors.push(e.message));
    try{
      await page.setContent('<html lang="vi"><head><title>Visual study</title></head><body><div id="root"></div></body></html>');
      await page.addStyleTag({content:css});await page.addScriptTag({content:code});
      const mount=async(mode:string)=>page.evaluate(m=>(window as unknown as {mountStudy:(s:string)=>void}).mountStudy(m),mode);
      const noOverflow=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      const dir=captureQaEnabled()?process.env.CAPTURE_VISUAL_V3_DIR:undefined;
      const review=async(name:string)=>{await noOverflow();const audit=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),name).toEqual([]);if(captureQaEnabled()){const dest=path.resolve("docs/qa/focused-reading");fs.mkdirSync(dest,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(dest,`${name}-${width}.jpg`),type:"jpeg",quality:60});}};
      await mount("vocab");await page.getByRole("button",{name:/Lật thẻ xem nghĩa/}).waitFor();
      expect(await page.getByRole("img",{name:"Tàu hỏa chở khách"}).count()).toBe(0);
      expect(await page.getByText("Tàu hỏa",{exact:true}).count()).toBe(0);
      await page.getByRole("button",{name:/Lật thẻ xem nghĩa/}).click();
      const illustration=page.getByText("Xem minh họa nét nghĩa",{exact:true});
      expect(await illustration.locator("..").getAttribute("open")).toBeNull();
      await illustration.click();
      await page.getByRole("img",{name:"Tàu hỏa chở khách"}).waitFor();
      await page.getByText("Họ từ & cụm từ (2)",{exact:true}).click();
      expect(await page.getByText("training",{exact:true}).count()).toBe(1);
      expect(await page.getByText("by train",{exact:true}).count()).toBeGreaterThan(0);
      await noOverflow();
      if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,"vocab-"+width+".jpg"),type:"jpeg",quality:85,fullPage:true});}
      await page.getByRole("button",{name:/3.*Tốt/}).click();
      expect(await page.evaluate(()=>(window as unknown as {rating:number}).rating)).toBe(3);
      await mount("reading");const passage=page.getByRole("region",{name:"Văn bản bài đọc"});
      await passage.waitFor();expect(await page.locator("mark[aria-label='Dẫn chứng khớp nguyên văn']").count()).toBe(0);
      await review("part7-passage");
      if(width<1024){await page.getByRole("button",{name:/Mở câu hỏi/}).click();await expect.poll(()=>page.evaluate(()=>document.activeElement?.getAttribute("aria-label"))).toBe("Câu hỏi bài đọc");await page.getByRole("button",{name:"Xem văn bản",exact:true}).press("Enter");await expect.poll(()=>page.evaluate(()=>document.activeElement?.getAttribute("aria-label"))).toBe("Văn bản bài đọc");await page.getByRole("button",{name:/Mở câu hỏi/}).click();}
      await review("part7-question");
      await page.getByRole("group",{name:"Chọn đáp án"}).getByRole("button").first().click();
      await page.getByRole("button",{name:"Câu tiếp theo"}).click();
      await page.getByRole("group",{name:"Chọn đáp án"}).getByRole("button").first().click();
      await page.getByRole("button",{name:"Nộp bài & Chấm điểm"}).click();
      await page.getByRole("region",{name:"Kết quả bài đọc"}).waitFor();
      expect(await page.locator("mark[aria-label='Dẫn chứng khớp nguyên văn']").count()).toBe(0);
      await page.getByRole("button",{name:/Câu 1, đúng/}).click();
      await page.getByRole("button",{name:"Xem dẫn chứng trong bài"}).click();
      const mark=page.locator("mark[aria-label='Dẫn chứng khớp nguyên văn']");await mark.waitFor();
      expect(await mark.textContent()).toBe("Submit by Friday.");
      expect(await passage.locator('[lang="en"]').textContent()).toBe("Please complete the form. Submit by Friday. Keep a copy.");
      await noOverflow();
      if(dir)await page.screenshot({path:path.join(dir,"reading-"+width+".jpg"),type:"jpeg",quality:85,fullPage:true});
      await review("part7-evidence");
      await mount("part6");await page.getByRole("heading",{name:"Training memo"}).waitFor();
      const blank=page.getByRole("button",{name:/Chỗ trống 1, câu 1/});
      await blank.press("Enter");await expect.poll(()=>page.evaluate(()=>document.activeElement?.getAttribute("aria-label"))).toBe("Câu hỏi bài đọc");
      expect(await page.getByRole("button",{name:/✓ Đúng/}).count()).toBe(0);
      await page.getByRole("group",{name:"Chọn đáp án"}).getByRole("button").first().click();
      if(width<1024)await page.getByRole("button",{name:"Xem văn bản",exact:true}).click();
      expect(await blank.innerText()).toContain("Friday");expect(await blank.getAttribute("aria-label")).toContain("đã chọn");
      await page.getByRole("button",{name:/Chỗ trống 2, câu 2/}).click();
      await page.getByRole("group",{name:"Chọn đáp án"}).getByRole("button").first().click();
      await page.getByRole("button",{name:"Nộp bài & Chấm điểm"}).click();await page.getByRole("region",{name:"Kết quả bài đọc"}).waitFor();
      if(width<1024)await page.getByRole("button",{name:"Xem văn bản",exact:true}).click();
      expect(await page.getByRole("button",{name:/Chỗ trống 2, câu 2, sai/}).innerText()).toContain("Monday");
      await review("part6-graded");
      await mount("formula");await page.getByText("Chủ ngữ",{exact:true}).waitFor();expect(await page.getByText("Quá khứ phân từ",{exact:true}).count()).toBe(1);
      await noOverflow();
      const audit=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(audit.violations.map(v=>v.id)).toEqual([]);
      expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
      expect(errors).toEqual([]);
    }finally{await context.close()}
  },60000);
});

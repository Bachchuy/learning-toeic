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
import {visualPool,createVisualRound,recallMatches,visualPairs} from "@/features/vocab/lib/visual-learning";

const require=createRequire(import.meta.url);
const linkShim:Plugin={name:"visual-engine-link",setup(b){
  b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"visual-engine"}));
  b.onLoad({filter:/.*/,namespace:"visual-engine"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));
}};
describe("Visual Learning Engine logic",()=>{
  it("deduplicates scenes and words, honors IT preference",()=>{
    const pool=visualPool("all",true);
    expect(pool).toHaveLength(100);
    expect(new Set(pool.map(a=>a.scene)).size).toBe(100);
    expect(visualPool("all",false)).toHaveLength(98);
    expect(visualPool("technology",false)).toEqual([]);
    expect(visualPool("technology",true)).toHaveLength(2);
  });
  it("creates bounded rounds with unique choices and no missing answer",()=>{
    for(const scope of ["all","office","travel","hospitality","retail","logistics","services","technology"] as const){
      const pool=visualPool(scope,true);
      const round=createVisualRound(pool,()=>.43);
      expect(round).toHaveLength(Math.min(8,pool.length));
      expect(new Set(round.map(q=>q.target.scene)).size).toBe(round.length);
      for(const q of round){expect(q.choices).toHaveLength(Math.min(4,pool.length));expect(q.choices.filter(a=>a.scene===q.target.scene)).toHaveLength(1);expect(new Set(q.choices.map(a=>a.word)).size).toBe(q.choices.length);}
    }
    expect(createVisualRound([])).toEqual([]);
  });
  it("normalizes recall without accepting arbitrary synonyms or substrings",()=>{
    expect(recallMatches("  Accounts   Payable ","accounts payable")).toBe(true);
    expect(recallMatches("Check–in","check-in")).toBe(true);
    expect(recallMatches("train","training")).toBe(false);
    expect(recallMatches("","train")).toBe(false);
  });
  it("includes only pairs whose two reviewed scenes are present",()=>{
    expect(visualPairs(visualPool("all",false))).toHaveLength(7);
    expect(visualPairs(visualPool("technology",true))).toEqual([]);
  });
});
describe("Visual Learning Engine browser",()=>{
  let browser:Browser,css:string,script:string;
  beforeAll(async()=>{
    const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
    const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
    css=compiled.build(scanner.scan());
    script=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {VisualLearningStudio} from "./src/features/vocab/components/visual-learning-studio";
      createRoot(document.getElementById("root")!).render(<main style={{padding:12,fontFamily:"Arial,sans-serif"}}><VisualLearningStudio includeIT={false}/></main>);
    `,[linkShim]);browser=await launchTestChromium();
  },30000);
  afterAll(async()=>{await browser?.close()});
  it.each([360,768,1280])("completes matching, explorer, recall and comparison at %dpx",async width=>{
    const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
    const page=await ctx.newPage();const errors:string[]=[],requests:string[]=[];
    page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push(r.url()));
    const dir=captureQaEnabled()?process.env.CAPTURE_VISUAL_ENGINE_DIR:undefined;
    const capture=async(name:string)=>{if(dir){fs.mkdirSync(dir,{recursive:true});await page.screenshot({path:path.join(dir,name+"-"+width+".jpg"),type:"jpeg",quality:83,fullPage:true})}};
    const noOverflow=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
    try{
      await page.setContent('<html lang="vi"><head><title>Visual Learning Engine</title></head><body><div id="root"></div></body></html>');
      await page.addStyleTag({content:css});await page.addScriptTag({content:script});
      await page.getByRole("button",{name:"Bắt đầu luyện"}).waitFor();
      expect(await page.getByLabel("Bối cảnh",{exact:true}).locator('option[value="technology"]').count()).toBe(0);
      await page.getByLabel("Bối cảnh",{exact:true}).selectOption("services");
      await page.getByRole("button",{name:"Bắt đầu luyện"}).click();
      const pool=visualPool("services",false);
      for(let i=0;i<pool.length;i++){
        const group=page.getByRole("group",{name:"Chọn hình"});
        await group.waitFor();
        const word=await page.locator('p[lang="en"]').first().textContent();
        const answer=pool.find(a=>a.word===word)!;
        const pick=i===0?answer:pool.find(a=>a.scene!==answer.scene)!;
        await group.getByRole("button").filter({has:page.getByRole("img",{name:pick.label,exact:true})}).click();
        await noOverflow();
        if(i===0)await capture("matching");
        await page.getByRole("button",{name:"Kiểm tra",exact:true}).click();
        await page.getByRole("status").getByText(i===0?"Chính xác!":"Chưa đúng — xem lại từ",{exact:true}).waitFor();
        await page.getByRole("button",{name:i+1===pool.length?"Xem kết quả":"Câu tiếp"}).click();
      }
      await page.getByRole("heading",{name:"Hoàn thành phiên"}).waitFor();
      expect(await page.getByText("1/"+pool.length,{exact:true}).count()).toBe(1);
      const modes=page.getByRole("group",{name:"Chế độ học"});
      await modes.getByRole("button",{name:/Khám phá bối cảnh/}).click();
      await page.getByLabel("Bối cảnh",{exact:true}).selectOption("all");
      const first=page.getByRole("button",{name:/Mở từ/}).first();
      await first.click();
      await page.getByRole("button",{expanded:true}).getByText("train",{exact:true}).waitFor();
      await noOverflow();await capture("explorer");
      await page.getByRole("button",{name:"Tiếp",exact:true}).click();
      await page.getByText("2/13",{exact:true}).waitFor();
      await modes.getByRole("button",{name:/Nhìn hình nhớ từ/}).click();
      await page.getByLabel("Bối cảnh",{exact:true}).selectOption("services");
      await page.getByRole("button",{name:"Bắt đầu luyện"}).click();
      const svg=page.getByRole("img").first();
      await svg.waitFor();
      const clue=await svg.getAttribute("aria-label");
      const target=pool.find(a=>a.label===clue)!;
      await page.getByLabel("Từ tiếng Anh là gì?").fill(" "+target.word.toUpperCase()+" ");
      await capture("recall");
      await page.getByRole("button",{name:"Kiểm tra",exact:true}).click();
      await page.getByRole("status").getByText("Chính xác!",{exact:true}).waitFor();
      await page.getByRole("button",{name:"Câu tiếp"}).click();
      await page.getByRole("button",{name:"Xem đáp án"}).click();
      await page.getByRole("status").getByText("Đáp án để tự đối chiếu",{exact:true}).waitFor();
      await modes.getByRole("button",{name:/Phân biệt khái niệm/}).click();
      await page.getByText("Chưa có cặp đối chiếu trong chủ đề này.").waitFor();
      await page.getByRole("button",{name:"Xem tất cả cặp"}).click();
      await page.getByText("accounts payable",{exact:true}).waitFor();
      await page.getByText("accounts receivable",{exact:true}).waitFor();
      await capture("comparison");await noOverflow();
      const audit=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
      expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
      await page.getByRole("button",{name:"Cặp tiếp"}).click();
      await page.getByText("surplus",{exact:true}).waitFor();
      expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
      expect(errors).toEqual([]);
    }finally{await ctx.close()}
  },30000);
});

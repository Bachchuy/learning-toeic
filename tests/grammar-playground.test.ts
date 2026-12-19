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
import {getGrammarLessonByCode} from "@/core/grammarLessons";
import {TENSE_DEMOS,getTenseDemo,MOMENTS,ASPECTS,SENTENCES,WORD_SLOTS,CONDITIONS,matchesAssembly} from "@/features/learn/lib/playground";
const require=createRequire(import.meta.url);
const shim:Plugin={name:"playground-link",setup(b){
 b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"playground"}));
 b.onLoad({filter:/.*/,namespace:"playground"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));
}};
const tenses=getGrammarLessonByCode("tenses")!.tensesDetail!.tenses;
describe("Grammar Playground",()=>{
 it("covers twelve canonical tense combinations with matched examples",()=>{
  const ids=MOMENTS.flatMap(m=>ASPECTS.map(a=>m+"_"+a.id));
  expect(Object.keys(TENSE_DEMOS).sort()).toEqual(ids.sort());
  for(const id of ids){const t=tenses.find(t=>t.id===id);expect(t).toBeDefined();expect(t?.formula.negative).toBeTruthy();expect(TENSE_DEMOS[id].en).toMatch(/[.!?]$/);expect(getTenseDemo(id,"negative")?.en).toContain(" not ");expect(getTenseDemo(id,"question")?.en).toMatch(/\?$/);}
 });
 it("checks only fixed assemblies and preserves transformation distinctions",()=>{
  for(const s of SENTENCES){const ids=s.chunks.map(c=>c.id);expect(matchesAssembly(s.chunks,ids)).toBe(true);expect(matchesAssembly(s.chunks,[...ids].reverse())).toBe(false);expect(matchesAssembly(s.chunks,ids.slice(1))).toBe(false);}
  expect(new Set(WORD_SLOTS.map(x=>x.word)).size).toBe(3);expect(CONDITIONS).toHaveLength(4);
 });
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {GrammarPlayground} from "./src/features/learn/components/grammar-playground";createRoot(document.getElementById("root")!).render(<main style={{padding:12}}><GrammarPlayground tenses={${JSON.stringify(tenses)}}/></main>);`,[shim]);
  browser=await launchTestChromium();
 },30000);
 afterAll(async()=>{await browser?.close()});
 it.each([360,768,1280])("explores all four labs at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  try{
   const p=await ctx.newPage(),errors:string[]=[],requests:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>requests.push(r.url()));
   await p.setContent('<html lang="vi"><head><title>Grammar Playground</title></head><body><div id="root"></div></body></html>');await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const modes=p.getByRole("group",{name:"Phòng thí nghiệm"}),slider=p.getByRole("slider");
   await slider.waitFor();const audit=async()=>{const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);};
   const capture=async(name:string)=>{const dir=captureQaEnabled()?process.env.CAPTURE_GRAMMAR_PLAYGROUND_DIR:undefined;if(dir){fs.mkdirSync(dir,{recursive:true});await p.screenshot({path:path.join(dir,name+"-"+width+".jpg"),type:"jpeg",quality:75,fullPage:true});}};
   for(let m=0;m<3;m++){await slider.fill(String(m));for(const a of ASPECTS){await p.getByRole("group",{name:"Dạng của thì"}).getByRole("button",{name:a.label,exact:true}).click();const id=MOMENTS[m]+"_"+a.id;for(const [form,label] of [["negative","Phủ định"],["question","Nghi vấn"],["affirmative","Khẳng định"]] as const){await p.getByRole("button",{name:label,exact:true}).click();await p.getByText(getTenseDemo(id,form)!.en,{exact:true}).waitFor();await p.getByText(tenses.find(t=>t.id===id)!.formula[form],{exact:true}).waitFor();}}}
   await p.getByRole("button",{name:"Phủ định",exact:true}).click();await p.getByText(tenses.find(t=>t.id==="future_perfect_continuous")!.formula.negative,{exact:true}).waitFor();await p.getByRole("button",{name:"Xem nghĩa"}).click();await p.getByText(getTenseDemo("future_perfect_continuous","negative")!.vi,{exact:true}).waitFor();await audit();await capture("tenses");
   await modes.getByRole("button",{name:"Ghép câu"}).click();
   for(const s of SENTENCES){await p.getByRole("group",{name:"Kiểu câu"}).getByRole("button",{name:s.label,exact:true}).click();const bank=p.getByRole("group",{name:"Kho cụm từ"});for(const [i,c] of s.chunks.entries()){const b=bank.getByRole("button",{name:c.text,exact:true});if(i===0&&width===1280)await b.dragTo(p.getByRole("group",{name:"Vùng lắp ráp câu"}));else{await b.focus();await b.press("Enter");}}await p.getByRole("button",{name:"Kiểm tra câu"}).click();await p.getByRole("status").getByText("Đúng câu mẫu!").waitFor();}
   await audit();await capture("assembly");
   await modes.getByRole("button",{name:"Biến đổi từ"}).click();
   for(const s of WORD_SLOTS){await p.getByRole("group",{name:"Vị trí từ"}).getByRole("button",{name:s.role,exact:true}).click();const bank=p.getByRole("group",{name:"Chọn dạng từ"});await bank.getByRole("button",{name:WORD_SLOTS.find(w=>w.word!==s.word)!.word,exact:true}).click();await p.getByRole("status").getByText("Dạng này chưa phù hợp.").waitFor();await bank.getByRole("button",{name:s.word,exact:true}).click();await p.getByRole("status").getByText("Chính xác!").waitFor();}
   await audit();await capture("words");await modes.getByRole("button",{name:"Câu điều kiện"}).click();
   for(const c of CONDITIONS){await p.getByRole("button",{name:c.type+" · "+c.label,exact:true}).click();await p.getByText(c.result,{exact:true}).waitFor();}
   await audit();await capture("conditions");expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
  }finally{await ctx.close()}
 },90000);
});

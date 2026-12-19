
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {describe,it,expect} from "vitest";
import * as tailwindcss from "tailwindcss";
import {Scanner} from "@tailwindcss/oxide";
import {bundleBrowserHarness,launchTestChromium} from "./helpers/chromium-react-harness";
import {captureQaEnabled} from "./helpers/qa-capture";
import {VOCAB_ASSETS,resolveVocabScene} from "@/features/vocab/lib/vocab-asset-catalog";
import essential from "../src/data/curated-decks/essential-600-words.json";
import part5 from "../src/data/curated-decks/ets-part5-vocab.json";
import itDeck from "../src/data/curated-decks/it-vocab.json";
import idioms from "../src/data/curated-decks/common-toeic-idioms.json";
const decks={essential,part5,it:itDeck,idioms};
const require=createRequire(import.meta.url);

describe("Visual Asset Factory catalogue",()=>{
  it("has unique reviewed senses and source references for every entry",()=>{
    expect(VOCAB_ASSETS).toHaveLength(102);
    expect(new Set(VOCAB_ASSETS.map(x=>x.scene)).size).toBe(100);
    expect(new Set(VOCAB_ASSETS.map(x=>resolveVocabScene(x.word,x.meaning))).size).toBe(102);
    for(const a of VOCAB_ASSETS){
      expect(a.label.length).toBeGreaterThan(5);
      for(const source of a.sources){
        expect(decks[source].some(x=>x.word.trim().toLowerCase()===a.word.toLowerCase()&&resolveVocabScene(x.word,x.meaning??"")?.scene===a.scene),a.word+" "+source).toBe(true);
      }
    }
    const counts=Object.fromEntries(Object.entries(decks).map(([name,rows])=>[name,rows.filter(row=>resolveVocabScene(row.word,row.meaning??"")).length]));
    expect(counts).toEqual({essential:52,part5:50,it:2,idioms:0});
  });
  it("does not confuse polysemy, prototype names or near matches",()=>{
    for(const [word,meaning] of [["train","đào tạo"],["chair","chủ trì (cuộc họp, ủy ban)"],["monitor","Quan sát, theo dõi"],["file","Sắp xếp, sắp đặt"],["port","cổng mạng"],["stack","ngăn xếp"],["terminal","dòng lệnh"],["constructor","anything"],["contract","thu nhỏ"]])expect(resolveVocabScene(word,meaning)).toBeUndefined();
    expect(resolveVocabScene(" TRAIN ","tàu hỏa")?.scene).toBe("train");
    expect(resolveVocabScene("train","Tàu hỏa".normalize("NFD"))?.scene).toBe("train");
  });
  it("renders all 100 distinct scenes without external requests and captures QA sheets",async()=>{
    const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
    const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
    const code=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {VOCAB_ASSETS} from "./src/features/vocab/lib/vocab-asset-catalog";
      import {VocabIllustration} from "./src/features/vocab/components/vocab-visual";
      const unique=[...new Map(VOCAB_ASSETS.map(a=>[a.scene,a])).values()];
      createRoot(document.getElementById("root")!).render(<main style={{fontFamily:"Arial,sans-serif",padding:16}}><h1 style={{fontSize:24,fontWeight:700}}>Visual Asset Factory · Batch 02B</h1><div id="asset-sheet" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,205px),1fr))",gap:12,marginTop:12}}>{unique.map(a=><section key={a.scene} data-scene={a.scene} style={{minWidth:0,background:"white",padding:10,borderRadius:12,border:"1px solid var(--color-border-default)"}}><h2 lang="en" style={{fontWeight:700,fontSize:16}}>{a.word}</h2><VocabIllustration word={a.word} meaning={a.meaning}/></section>)}</div></main>);
    `);
    const browser=await launchTestChromium();
    try{
      const page=await browser.newPage({viewport:{width:1280,height:900}});
      const errors:string[]=[],requests:string[]=[];
      page.on("pageerror",e=>errors.push(e.message));
      page.on("request",r=>requests.push(r.url()));
      await page.setContent('<html lang="vi"><head><title>Asset factory QA</title></head><body><div id="root"></div></body></html>');
      await page.addStyleTag({content:compiled.build(scanner.scan())});await page.addScriptTag({content:code});
      await page.locator("[data-scene]").first().waitFor();
      expect(await page.getByRole("img").count()).toBe(100);
      const renderChecks=await page.locator("svg[role=img]").evaluateAll(nodes=>nodes.map(n=>({label:n.getAttribute("aria-label"),shapes:n.querySelectorAll("path,rect,circle,ellipse,text").length,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height})));
      expect(renderChecks.every(x=>x.label&&x.shapes>4&&x.width>0&&x.height>0)).toBe(true);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      const dir=captureQaEnabled()?process.env.CAPTURE_ASSET_FACTORY_DIR:undefined;
      if(dir){
        fs.mkdirSync(dir,{recursive:true});
        await page.screenshot({path:path.join(dir,"catalogue-1280.jpg"),type:"jpeg",quality:85,fullPage:true});
        // Export real rendered vector markup with the existing resolved palette for design review.
        const svgs=await page.locator("[data-scene]").evaluateAll(nodes=>nodes.map(n=>{
          const svg=n.querySelector("svg")!;const clone=svg.cloneNode(true) as SVGElement;
          const originals=[svg,...svg.querySelectorAll("*")],copies=[clone,...clone.querySelectorAll("*")];
          originals.forEach((node,i)=>{for(const a of ["fill","stroke"]){const v=node.getAttribute(a);if(v?.startsWith("var("))copies[i].setAttribute(a,getComputedStyle(node).getPropertyValue(a));}});
          clone.setAttribute("xmlns","http://www.w3.org/2000/svg");clone.setAttribute("width","320");clone.setAttribute("height","160");clone.removeAttribute("class");
          return {scene:n.getAttribute("data-scene"),word:n.querySelector("h2")?.textContent,label:svg.getAttribute("aria-label"),svg:clone.outerHTML};
        }));
        fs.writeFileSync(path.join(dir,"catalogue-vectors.json"),JSON.stringify(svgs));
      }
      await page.setViewportSize({width:360,height:800});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      if(dir)await page.screenshot({path:path.join(dir,"catalogue-360.jpg"),type:"jpeg",quality:85,fullPage:true});
      expect(errors).toEqual([]);expect(requests.filter(r=>/^https?:/.test(r))).toEqual([]);
    }finally{await browser.close();}
  },30000);
});

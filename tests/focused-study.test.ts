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
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {buildStudyScreens} from "@/features/learn/lib/lesson-flow";

const require=createRequire(import.meta.url);
const tags=getGrammarLessonSummaries().map(l=>l.tagCode);
const shim:Plugin={name:"focused-study-link",setup(b){b.onResolve({filter:/^next\/link$/},()=>({path:"link",namespace:"focused-study"}));b.onLoad({filter:/.*/,namespace:"focused-study"},()=>({loader:"tsx",resolveDir:process.cwd(),contents:'export default function Link({href,children,...rest}:{href:string;children:React.ReactNode}){return <a href={href} {...rest}>{children}</a>}' }));}};

describe("RC-07 Focused Study actual page components",()=>{
 let browser:Browser,css:string,script:string;
 beforeAll(async()=>{
  const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
  const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
  css=compiled.build(scanner.scan());
  script=await bundleBrowserHarness(`import {createRoot} from "react-dom/client";import {useState} from "react";
import {getGrammarLessonSummaries,getGrammarLessonByCode,buildLessonMicroModules} from "@/core/grammarLessons";
import {getRoadmapContextByTag} from "@/core/roadmap";
import {collectLessonHighlightsMap} from "@/core/lessonHighlights";
import {LearnIndexView} from "@/features/learn/components/learn-index-view";
import {LessonDetailView} from "@/features/learn/components/lesson-detail-view";
function App(){const [tag,setTag]=useState("index");const lesson=getGrammarLessonByCode(tag);return <><label htmlFor="test-route">Test route</label><select id="test-route" value={tag} onChange={e=>setTag(e.target.value)}><option value="index">index</option>{getGrammarLessonSummaries().map(l=><option key={l.tagCode}>{l.tagCode}</option>)}</select><main className="mx-auto max-w-5xl px-3">{lesson?<LessonDetailView key={tag} lesson={lesson} modules={buildLessonMicroModules(lesson)} roadmapContext={getRoadmapContextByTag(tag)} highlightsBySentence={collectLessonHighlightsMap(lesson)}/>:<LearnIndexView lessons={getGrammarLessonSummaries()}/>}</main></>}
createRoot(document.getElementById("root")!).render(<App/>);`,[shim]);browser=await launchTestChromium();
 },45000);
 afterAll(async()=>{await browser?.close()},30000);
 it.each([360,768,1280])("preserves learning functionality and optional controls at %dpx",async width=>{
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});try{
   const p=await ctx.newPage(),errors:string[]=[];
   p.on("pageerror",e=>errors.push(e.message));
   await p.route("http://focused-study.test/",route=>route.fulfill({contentType:"text/html",body:'<html lang="vi"><head><title>Focused Study</title></head><body><div id="root"></div></body></html>'}));await p.goto("http://focused-study.test/");await p.addStyleTag({content:css});await p.addScriptTag({content:script});
   const route=p.getByLabel("Test route");await route.waitFor();
   const noOverflow=async()=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
   const output=path.resolve("docs/qa/rc07-focused-study");fs.mkdirSync(output,{recursive:true});
   const capture=async(name:string)=>{await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(output,`${name}-${width}.jpg`),type:"jpeg",quality:55});};
   const audit=async(name:string)=>{const a=await new AxeBuilder({page:p}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),`${name} at ${width}px`).toEqual([]);};
   await p.locator("#next-roadmap-step-heading").waitFor();await noOverflow();await capture("roadmap");await audit("roadmap");
   const map=p.locator("details").filter({hasText:"Xem bản đồ hành trình 4 chặng"});
   expect(await map.getAttribute("open")).toBeNull();await map.locator("summary").click();await expect.poll(()=>map.getAttribute("open")).not.toBeNull();await noOverflow();
   await p.getByRole("tab",{name:/16 chủ điểm/}).click();
   const advanced=p.locator("details").filter({hasText:"Lọc nâng cao và sắp xếp"});
   expect(await advanced.getAttribute("open")).toBeNull();
   await p.getByLabel("Tìm kiếm chủ điểm ngữ pháp").fill("tenses");
   await p.getByRole("heading",{name:"Thì động từ (Tenses)"}).waitFor();
   await advanced.locator("summary").click();await p.getByLabel("Sắp xếp theo").selectOption("time_asc");
   await p.getByRole("button",{name:"Đặt lại",exact:true}).click();
   await noOverflow();await capture("catalogue");await audit("catalogue");
   for(const tag of tags){
    await p.evaluate(()=>{history.replaceState(null,"","/");window.dispatchEvent(new PopStateEvent("popstate"));});
    await route.selectOption(tag);
    const guided=p.locator("[data-guided-study]");
    await guided.waitFor();
    await p.locator('label[for="test-route"],#test-route').evaluateAll(els=>els.forEach(el=>(el as HTMLElement).style.display="none"));
    await p.evaluate(()=>window.scrollTo(0,0));
    const lessonData=getGrammarLessonByCode(tag)!;const parts=buildLessonMicroModules(lessonData);
    const screens=buildStudyScreens(lessonData,parts[0],parts.length===1);
    const region=guided.getByRole("region",{name:"Nội dung đoạn học"});
    await region.getByRole("heading",{level:2,name:screens[0].title,exact:true}).waitFor();
    const next=guided.getByRole("button",{name:"Tiếp tục",exact:true});
    const nextBox=await next.boundingBox();expect(nextBox).toBeTruthy();expect(nextBox!.y+nextBox!.height).toBeLessThanOrEqual(900);
    expect(await p.evaluate(()=>document.documentElement.scrollHeight<=window.innerHeight+1)).toBe(true);
    await next.press("Enter");
    await expect.poll(()=>new URL(p.url()).searchParams.get("step")).toBe(screens[1].id);
    await region.getByRole("heading",{level:2,name:screens[1].title,exact:true}).waitFor();
    await guided.getByRole("button",{name:"Quay lại",exact:true}).click();
    await expect.poll(()=>new URL(p.url()).searchParams.get("step")).toBe(screens[0].id);
    if(["word_form","tenses","passive_voice"].includes(tag)){await capture("guided-"+tag);await audit("guided-"+tag);}
    if(tag==="tenses"){
     const formPicker=region.getByRole("group",{name:"Dạng câu hiện tại đơn"});
     const kindPicker=region.getByRole("group",{name:"Loại động từ"});
     for(const [kind,label,count] of [["verb","Động từ thường",2],["be","Động từ be",3]] as const){
      await kindPicker.getByRole("button",{name:label,exact:true}).click();
      for(const [form,caption] of [["affirmative","Khẳng định"],["negative","Phủ định"],["question","Nghi vấn"]] as const){
       await formPicker.getByRole("button",{name:caption,exact:true}).click();
       const block=region.locator("[data-present-form]");
       expect(await block.getAttribute("data-present-form")).toBe(form);expect(await block.getAttribute("data-present-kind")).toBe(kind);
       const examples=block.getByRole("group",{name:"Chọn chủ ngữ minh họa"}).getByRole("button");
       expect(await examples.count()).toBe(count);
       const seen=new Set<string>();
       for(let i=0;i<count;i++){await examples.nth(i).click();seen.add(await block.locator("[data-present-example] p[lang=en]").innerText());expect(await block.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(1);}
       expect(seen.size).toBe(count);
       expect(await block.locator("[data-formula-role]").count()).toBeGreaterThan(1);
       await noOverflow();expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
      }
     }
     await capture("t1-be-question");await audit("t1-be-question");
     await p.evaluate(()=>{history.replaceState(null,"","/?part=1&step=present_simple-negative");window.dispatchEvent(new PopStateEvent("popstate"));});
     await expect.poll(()=>region.locator("[data-present-form]").getAttribute("data-present-form")).toBe("negative");
     await expect.poll(()=>region.locator("[data-present-form]").getAttribute("data-present-kind")).toBe("verb");
     await capture("t1-verb-negative");await audit("t1-verb-negative");
     const menu=guided.getByText("Mục lục và tùy chọn",{exact:true});
     for(const id of ["tutor-0","tutor-present-simple-does","tutor-present-simple-be"]){
      if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
      await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(id);
      const screen=screens.find(s=>s.id===id);if(screen?.kind!=="tutor")throw Error(id);
      const sentence=region.locator("[data-tutor-sentence]"),choices=region.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
      expect(await sentence.locator("mark").count()).toBe(0);
      await choices.nth((screen.question.correct+1)%3).click();expect(await region.getByRole("status").getAttribute("data-result")).toBe("retry");
      expect(await sentence.locator("mark").count()).toBe(0);
      await choices.nth(screen.question.correct).click();expect(await region.getByRole("status").getAttribute("data-result")).toBe("correct");
      expect(await sentence.locator("mark").count()).toBe(screen.question.solutionRoles?.length??0);
      await noOverflow();
     }
     await capture("t1-tutor-be");await audit("t1-tutor-be");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("present_continuous-notes");
     const notes=region.locator("[data-present-continuous-notes]");
     await notes.getByRole("button",{name:"Đổi nghĩa",exact:true}).click();
     expect(await notes.getByText("I am thinking about the plan.",{exact:true}).count()).toBe(1);
     await notes.getByRole("button",{name:"Dấu hiệu",exact:true}).click();
     expect(await notes.getByText("I need help now.",{exact:true}).count()).toBe(1);
     await noOverflow();await audit("t2-continuous-notes");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("present_continuous-form");
     const matrix=region.locator("[data-tense-form-matrix]");
     expect(await matrix.locator("tbody tr").count()).toBe(3);
     await matrix.getByRole("button",{name:"Nghi vấn",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("Is the clerk checking the invoices now?");
     await noOverflow();await capture("t2-continuous-matrix");await audit("t2-continuous-matrix");
     const subjects=region.getByRole("group",{name:"Chọn chủ ngữ minh họa"});
     await subjects.getByRole("button",{name:"I",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("Am I checking the invoices now?");
     await subjects.getByRole("button",{name:"You / we / they",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("Are they checking the invoices now?");
     await matrix.getByRole("button",{name:"Phủ định",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("They are not checking the invoices now.");
     await noOverflow();
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByText("Ma trận 12 thì",{exact:true}).click();
     const overview=guided.locator("[data-tense-overview-matrix]");
     expect(await overview.locator("tbody button").count()).toBe(12);
     await overview.getByRole("button",{name:"Quá khứ đơn",exact:true}).click();
     await expect.poll(()=>region.locator("[data-tense-matrix-study]").getAttribute("data-tense-matrix-study")).toBe("past_simple");
     await region.getByRole("button",{name:"Động từ be",exact:true}).click();
     await region.locator("[data-tense-form-matrix]").getByRole("button",{name:"Phủ định",exact:true}).click();
     expect(await region.locator("[data-matrix-example] p[lang=en]").innerText()).toBe("The office was not quiet yesterday.");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Chọn học phần",{exact:true}).selectOption("0");
     if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
     await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("present_simple-form");
    }
    if(tag==="word_form"){
     const menu=guided.getByText("Mục lục và tùy chọn",{exact:true});
     const possessive=screens.find(s=>s.kind==="content"&&s.title.startsWith("Sau Tính từ sở hữu"))!;
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(possessive.id);
     const marks=region.locator("mark[data-grammar-role]");
     await expect.poll(()=>marks.allTextContents()).toEqual(["her","outstanding","performance"]);
     expect(await marks.evaluateAll(els=>new Set(els.map(el=>getComputedStyle(el).color)).size)).toBe(3);
     const legend=region.getByRole("group",{name:"Chú giải vai trò ngữ pháp"});
     expect(await legend.innerText()).toContain("Tính từ sở hữu");expect(await legend.innerText()).toContain("Danh từ / cụm danh từ");
     await capture("guided-possessive-semantic");await audit("guided-possessive-semantic");
     const preposition=screens.find(s=>s.kind==="content"&&s.title==="Sau Giới từ")!;
     expect(preposition.kind==="content"&&preposition.examples?.length).toBe(3);
     expect(screens.some(s=>s.label==="Ví dụ bổ sung")).toBe(false);
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(preposition.id);
     const examples=region.getByRole("group",{name:"Chọn ví dụ"});
     await examples.getByRole("button",{name:"Ví dụ 2",exact:true}).click();
     await region.getByText(/The two parties agreed/).first().waitFor();
     await region.getByText(/To là giới từ trong agree to something/).waitFor();
     await capture("guided-preposition");
     for(const [exampleNumber,sentence,wrong,correct,marked] of [
      [2,"The committee objected to the proposed fee.","objected","the proposed fee",["to","the proposed fee"]],
      [1,"We apologize for the unexpected delay.","We","the unexpected delay",["for","the unexpected delay"]],
      [3,"Before signing the contract, read the terms carefully.","read the terms","signing the contract",["Before","signing the contract"]],
     ] as const){
      await examples.getByRole("button",{name:"Ví dụ "+exampleNumber,exact:true}).click();
      await region.getByText("Thử tự nhận diện",{exact:true}).click();
      const practice=region.locator("[data-recognition-practice]");
      await practice.getByText(sentence,{exact:true}).waitFor();
      expect(await practice.locator("mark").count()).toBe(0);
      await practice.getByRole("button",{name:wrong,exact:true}).click();
      await practice.getByRole("status").getByText(/Chưa đúng/).waitFor();
      expect(await practice.locator("mark").count()).toBe(0);
      await practice.getByRole("button",{name:correct,exact:true}).click();
      await practice.getByRole("status").getByText(/Chính xác/).waitFor();
      expect(await practice.locator("mark").allTextContents()).toEqual([...marked]);
      const success=practice.getByRole("button",{name:correct,exact:true});expect(await success.getAttribute("data-result")).toBe("correct");expect(await success.evaluate(e=>getComputedStyle(e).opacity)).toBe("1");expect(await success.evaluate(e=>getComputedStyle(e).color)).toBe("rgb(4, 120, 87)");expect(await success.locator(".study-check").count()).toBe(1);
      await practice.getByRole("button",{name:"Làm lại câu này",exact:true}).click();
      expect(await practice.locator("mark").count()).toBe(0);
      await region.getByText("Thử tự nhận diện",{exact:true}).click();
     }
     await region.evaluate(el=>el.scrollTo(0,0));await capture("guided-preposition-ing");await audit("guided-preposition-ing");
     expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
     const tutor=screens.find(s=>s.kind==="tutor")!;
     if(tutor.kind!=="tutor")throw Error("Missing tutor");
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(tutor.id);
     const nounSentence=region.locator("[data-tutor-sentence]");
     await expect.poll(()=>nounSentence.locator("mark").allTextContents()).toEqual(["a new budget"]);
     expect(await nounSentence.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(0);
     expect(await nounSentence.locator("mark").evaluateAll(els=>els.every(e=>getComputedStyle(e).textDecorationLine.includes("underline")))).toBe(true);
     const answers=region.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
     await answers.nth((tutor.question.correct+1)%3).click();expect(await region.getByRole("status").getAttribute("data-result")).toBe("retry");
     expect(await nounSentence.locator("mark").allTextContents()).toEqual(["a new budget"]);
     expect(await nounSentence.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(0);
     await answers.nth(tutor.question.correct).click();
     const correctAnswer=answers.nth(tutor.question.correct);expect(await correctAnswer.getAttribute("data-result")).toBe("correct");
     await expect.poll(()=>nounSentence.locator("mark").allTextContents()).toEqual(["a","new","budget"]);
     expect(await nounSentence.locator("mark").evaluateAll(els=>new Set(els.map(e=>getComputedStyle(e).color)).size)).toBe(3);
     expect(await correctAnswer.evaluate(e=>getComputedStyle(e).backgroundColor)).toBe("rgb(236, 253, 245)");
     expect(await correctAnswer.evaluate(e=>getComputedStyle(e).opacity)).toBe("1");
     expect(await correctAnswer.locator(".study-check").evaluate(e=>getComputedStyle(e).animationName)).toBe("none");
     await audit("guided-tutor-correct");await capture("guided-tutor-correct");
     await p.emulateMedia({reducedMotion:"no-preference"});
     expect(await correctAnswer.locator(".study-check").evaluate(e=>getComputedStyle(e).animationName)).toBe("study-check-pop");
     await p.emulateMedia({reducedMotion:"reduce"});
     expect(await next.isVisible()).toBe(true);
     const exercise=screens.find(s=>s.kind==="exercise")!;
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(exercise.id);
     await expect.poll(()=>guided.locator("details").first().getAttribute("open")).toBeNull();
     await region.getByRole("group",{name:"Lựa chọn cho câu 1"}).getByRole("button").first().click();
     await region.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).click();
     await region.getByText("Giải thích từng bước",{exact:true}).waitFor();
     await next.click();await guided.getByRole("button",{name:"Quay lại",exact:true}).click();
     await region.getByText("Giải thích từng bước",{exact:true}).waitFor();
     await region.getByRole("button",{name:"Làm lại",exact:true}).click();
     await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("finish");
     await guided.getByRole("button",{name:"Học phần tiếp",exact:true}).click();await expect.poll(()=>new URL(p.url()).searchParams.get("part")).toBe("2");
     await guided.getByRole("button",{name:"Quay lại",exact:true}).click();await expect.poll(()=>new URL(p.url()).searchParams.get("step")).toBe("finish");
     for(const partIndex of [1,2,3,4]){
      await menu.click();await guided.getByLabel("Chọn học phần",{exact:true}).selectOption(String(partIndex));
      for(let ruleIndex=0;ruleIndex<(partIndex===4?0:3);ruleIndex++){
       await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("rule-"+ruleIndex);
       const formula=region.locator("[data-grammar-formula]");
       await formula.waitFor();expect(await formula.locator("[data-formula-role]").count()).toBeGreaterThanOrEqual(2);
       expect(await region.locator("[data-inline-english]").count()).toBeGreaterThanOrEqual(partIndex===3||ruleIndex===2&&partIndex===1?0:1);
       if(partIndex===1&&ruleIndex===1){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        await tabs.getByRole("button",{name:"Ví dụ 2",exact:true}).click();
        expect(await region.locator('mark[data-grammar-role="linkingVerb"]').first().innerText()).toBe("are");
        expect(await formula.locator('[data-formula-role="linkingVerb"]').first().evaluate(e=>getComputedStyle(e).color)).toBe(await region.locator('mark[data-grammar-role="linkingVerb"]').first().evaluate(e=>getComputedStyle(e).color));
        await capture("g1-linking-formula");await audit("g1-linking-formula");
       }
       if(partIndex===3&&ruleIndex===2){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        for(const [name,count] of [["decide",4],["compete",5],["rely",4],["succeed",4]] as const){
         await tabs.getByRole("button",{name:"Họ từ "+name,exact:true}).click();
         const family=region.locator("[data-word-family]");
         expect(await family.getAttribute("data-word-family")).toBe(name);
         expect(await family.locator("[data-family-entry]").count()).toBe(count);
         expect(await family.locator("mark").count()).toBe(count);
         expect(await family.innerText()).not.toContain("->");
         await noOverflow();
        }
        await tabs.getByRole("button",{name:"Họ từ compete",exact:true}).click();
        expect(await region.locator("[data-family-entry]").evaluateAll(els=>els.map(e=>e.getAttribute("data-family-entry")))).toEqual(["compete","competition","competitor","competitive","competitively"]);
        await capture("g3-word-family");await audit("g3-word-family");
       }
       if(partIndex===3&&ruleIndex===1){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        for(const [i,suffix] of ["ify","en","ize","ate","ify","ise"].entries()){
         await tabs.getByRole("button",{name:"Ví dụ "+(i+1),exact:true}).click();
         expect(await region.locator("mark").allTextContents()).toEqual([suffix]);
         expect(await region.locator("mark").first().getAttribute("data-grammar-role")).toBe("verbSuffix");
        }
        await capture("g3-suffix-focus");await audit("g3-suffix-focus");
       }
       if(partIndex===2&&ruleIndex===2){
        const tabs=region.getByRole("group",{name:"Chọn ví dụ"});
        for(const [number,word] of [[3,"carefully"],[4,"patiently"]] as const){
         await tabs.getByRole("button",{name:"Ví dụ "+number,exact:true}).click();
         expect(await region.locator('mark[data-grammar-role="adverb"]').last().innerText()).toBe(word);
         const sentence=region.locator('p[lang="en"]').first();
         expect((await sentence.innerText()).endsWith(word+".")).toBe(true);
        }
        await capture("g2-final-adverb");await audit("g2-final-adverb");
       }
       await noOverflow();expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
      }
      if(partIndex===4){
       for(const [id,expected] of [
        ["signal-0",["tion","sion","ment","ance","ence","ity","ness","er","or"]],
        ["signal-1",["able","ible","ive","al","ous","ful","ic","ent"]],
        ["signal-2",["ly","ly"]],
        ["signal-4",["ize","ise","ate","en","ify"]]
       ] as const){
        if(!await guided.getByLabel("Đến đoạn",{exact:true}).isVisible())await menu.click();
        await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(id);
        const recap=region.locator("[data-suffix-recap]");
        expect(await recap.locator("mark").allTextContents()).toEqual([...expected]);
        expect(await recap.locator("mark:not([data-suffix-ending])").count()).toBe(0);
        await noOverflow();
        expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
        if(id==="signal-0"){await capture("g4-suffix-noun");await audit("g4-suffix-noun");}
       }
       for(const [i,bad,good] of [[0,"application","applicant"],[1,"efficiently","manner"],[2,"duplication","duplicate"]] as const){
        await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption("trap-"+i);
        const trap=region.locator("[data-word-form-trap]");
        expect(await trap.locator("[data-trap-error]").innerText()).toBe(bad);
        expect(await trap.locator("mark[data-grammar-role]").first().innerText()).toBe(good);
        expect(await trap.getByText("Không phù hợp",{exact:true}).count()).toBe(1);
        expect(await trap.locator("[data-trap-lead]").innerText()).not.toBe("");
        expect(await trap.locator("[data-trap-pattern]").count()).toBe(i===0?1:2);
        expect(await trap.locator("[data-trap-takeaway]").innerText()).toContain("Cách tránh bẫy:");
        expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
        await noOverflow();
        if(i===1){await capture("g4-trap-ly");await audit("g4-trap-ly");}
       }
      }
      const entries=buildStudyScreens(lessonData,parts[partIndex],false).filter(s=>s.kind==="tutor");
      expect(entries).toHaveLength(partIndex===4?7:3);
      for(const entry of entries){
       if(entry.kind!=="tutor")throw Error("Missing question");
       await menu.click();await guided.getByLabel("Đến đoạn",{exact:true}).selectOption(entry.id);
       const q=entry.question,sentence=region.locator("[data-tutor-sentence]");
       const blank=/_{3,}/.test(q.sentence);
       const expected=blank?[]:(q.promptRoles??[]).map(s=>s.text);
       await expect.poll(()=>sentence.locator("mark").allTextContents()).toEqual(expected);
       expect(await sentence.locator("p").innerText()).toBe(q.sentence);
       expect(await sentence.getByRole("group",{name:"Chú giải vai trò ngữ pháp"}).count()).toBe(0);
       const choices=region.getByRole("group",{name:"Câu trả lời của bạn"}).getByRole("button");
       await choices.nth((q.correct+1)%q.choices.length).click();
       expect(await sentence.locator("mark").allTextContents()).toEqual(expected);
       await choices.nth(q.correct).click();
       expect(await sentence.locator("p").innerText()).toBe(q.sentence.replace(/_{3,}/,q.choices[q.correct].label));
       expect(await sentence.locator("mark").allTextContents()).toEqual(q.solutionRoles!.map(s=>s.text));
       expect(await choices.nth(q.correct).getAttribute("data-result")).toBe("correct");
       expect((await next.boundingBox())!.y+(await next.boundingBox())!.height).toBeLessThanOrEqual(900);
       await noOverflow();
       if(["tutor-adj-link","tutor-adv-degree","tutor-verb-suffix","tutor-trap-ly","tutor-mixed-adverb"].includes(entry.id)){await capture(entry.id);await audit(entry.id);}
      }
     }
     await menu.click();await guided.getByLabel("Chọn học phần",{exact:true}).selectOption("0");

    }
    await guided.getByRole("button",{name:"Tra cứu toàn bài",exact:true}).click();
    const toggle=p.getByRole("button",{name:width<1024?"Từng phần":"Chuyển sang từng phần ngắn",exact:true});
    await toggle.click();
    await p.locator('label[for="test-route"],#test-route').evaluateAll(els=>els.forEach(el=>(el as HTMLElement).style.display=""));
    await p.locator("#lesson-observation").waitFor();
    expect(await p.locator("h1").count()).toBe(1);
    const shortcuts=p.locator("details").filter({hasText:"Các bước học và lối tắt"});
    expect(await shortcuts.getAttribute("open")).toBeNull();
    await shortcuts.locator("summary").click();
    const nav=p.getByRole("navigation",{name:"Các bước học tương tác"});
    expect(await nav.getByRole("link").count()).toBe(5);
    for(const link of await nav.getByRole("link").all()){const href=await link.getAttribute("href");expect(await p.locator(href!).count()).toBe(1);}
    await shortcuts.locator("summary").click();
    const lab=p.getByRole("region",{name:"Vận dụng tương tác"});
    expect(await lab.getByRole("button",{name:"Mở thực hành tương tác"}).getAttribute("aria-expanded")).toBe("false");
    if(width>=1024){
     const cheat=p.locator('aside[aria-label="Mục lục học phần và bảng tra nhanh"] section[aria-label="Tra nhanh dấu hiệu 5 giây"]');
     if(await cheat.count())expect(await cheat.getByRole("button").first().getAttribute("aria-expanded")).toBe("false");
    }
    await noOverflow();if(["tenses","passive_voice","word_form"].includes(tag)){await capture(tag);await audit(tag);}
    expect(await p.locator("#lesson-observation details").first().getAttribute("open")).toBeNull();
    if(tag==="tenses"){
     const form=p.getByRole("group",{name:"Dạng câu hiện tại đơn",exact:true});
     await form.getByRole("button",{name:"Phủ định",exact:true}).click();await p.locator("[data-present-example]").getByText("They do not check invoices on Sundays.",{exact:true}).waitFor();
     await form.getByRole("button",{name:"Nghi vấn",exact:true}).click();await p.locator("[data-present-example]").getByText("Do they check invoices every morning?",{exact:true}).waitFor();
     await form.getByRole("button",{name:"Khẳng định",exact:true}).click();await noOverflow();
    }
    if(tag==="word_form"){
     const selectPart=async(index:number)=>{if(width<1024)await p.getByLabel("Chọn học phần",{exact:true}).selectOption(String(index));else await p.getByRole("navigation",{name:"Danh sách các học phần nhỏ"}).getByRole("button").nth(index).click();};
     const lesson=getGrammarLessonByCode(tag)!;const mod=buildLessonMicroModules(lesson)[0];const rules=mod.section!.rules;
     if(rules.length>1){const picker=p.getByRole("combobox",{name:"Chọn quy tắc",exact:true});await picker.selectOption("1");await p.getByRole("heading",{name:rules[1].title,exact:true}).waitFor();expect(await p.getByRole("heading",{name:rules[0].title,exact:true}).count()).toBe(0);await picker.selectOption("0");}
     const examples=rules[0].examples;if(examples.length>1){const controls=p.getByRole("group",{name:"Điều hướng ví dụ",exact:true});await controls.getByRole("button",{name:"Tiếp →"}).click();await expect.poll(()=>controls.innerText()).toContain("2/"+examples.length);await controls.getByRole("button",{name:"← Trước"}).click();await expect.poll(()=>controls.innerText()).toContain("1/"+examples.length);}
     const firstExercise=p.getByRole("group",{name:"Lựa chọn cho câu 1"});
     await firstExercise.getByRole("button").first().click();
     await p.getByRole("button",{name:"Kiểm tra đáp án",exact:true}).first().click();
     const snapshot=await p.evaluate(()=>localStorage.getItem("toeic_learn_progress_v1"));
     expect(snapshot).toBeTruthy();
     await selectPart(1);
     const overview=p.locator("#lesson-observation details").first();
     await overview.locator(":scope > summary").waitFor();
     expect(await overview.getAttribute("open")).toBeNull();
     await shortcuts.locator("summary").click();
     await nav.getByRole("link",{name:/Khám phá/}).press("Enter");
     expect(await overview.getAttribute("open")).not.toBeNull();
     await p.locator("#lesson-discovery").waitFor();
     await noOverflow();await audit("word_form-part2");
     await selectPart(0);
     expect(await p.evaluate(()=>localStorage.getItem("toeic_learn_progress_v1"))).toBe(snapshot);
     await p.getByRole("navigation",{name:"Chọn câu tự luyện"}).getByRole("button").first().click();
     await p.getByText("Giải thích từng bước").first().waitFor();
     await noOverflow();
    }
   }
   expect(errors).toEqual([]);
  }finally{await ctx.close()}
 },120000);
});

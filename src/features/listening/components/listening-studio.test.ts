import {describe,it,expect,beforeAll,afterAll} from "vitest";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import AxeBuilder from "@axe-core/playwright";
import * as tailwindcss from "tailwindcss";
import {Scanner} from "@tailwindcss/oxide";
const require=createRequire(import.meta.url);
import type {Browser} from "@playwright/test";
import {bundleBrowserHarness,launchTestChromium} from "../../../../tests/helpers/chromium-react-harness";
import {captureQaEnabled} from "../../../../tests/helpers/qa-capture";
import {LISTENING_LESSONS} from "@/data/listening-practice";

describe("starter listening corpus",()=>{
  it("uses six independent lessons and valid question indices",()=>{
    expect(LISTENING_LESSONS).toHaveLength(6);
    expect(new Set(LISTENING_LESSONS.map(l=>l.id)).size).toBe(6);
    for(const l of LISTENING_LESSONS){
      expect(l.lines.length).toBeGreaterThan(0);
      for(const q of l.questions){expect(q.correct).toBeGreaterThanOrEqual(0);expect(q.correct).toBeLessThan(q.options.length);}
    }
  });
});

describe("Listening Studio browser interaction",()=>{
  let browser:Browser,code:string,css:string;
  beforeAll(async()=>{
    const scanner=new Scanner({sources:[{base:path.resolve("src"),pattern:"**/*.{ts,tsx}",negated:false}]});
    const compiled=await tailwindcss.compile(fs.readFileSync("src/app/globals.css","utf8"),{loadStylesheet:async id=>{const f=require.resolve(id==="tailwindcss"?"tailwindcss/index.css":id);return {path:f,base:path.dirname(f),content:fs.readFileSync(f,"utf8")};}});
    css=compiled.build(scanner.scan());
    code=await bundleBrowserHarness(`
      import {createRoot} from "react-dom/client";
      import {ListeningStudio} from "./src/features/listening/components/listening-studio";
      createRoot(document.getElementById("root")!).render(<main className="mx-auto max-w-5xl px-3"><ListeningStudio/></main>);
    `);
    browser=await launchTestChromium();
  },30000);
  afterAll(async()=>{await browser?.close();});
  it.each([360,768,1280])("supports dictation, quiz, self-review and TTS fallback at %dpx",async width=>{
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});const page=await context.newPage();
    const requests:string[]=[];
    page.on("request",r=>requests.push(r.url()));
    try{
      await page.setContent('<html lang="vi"><head><title>Listening Studio</title></head><body><div id="root"></div></body></html>');await page.addStyleTag({content:css});
      const audit=async(name:string)=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);const a=await new AxeBuilder({page}).include("main").withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();expect(a.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),name).toEqual([]);if(captureQaEnabled()){const dir=path.resolve("docs/qa/focused-listening");fs.mkdirSync(dir,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:path.join(dir,`${name}-${width}.jpg`),type:"jpeg",quality:60});}};
      await page.evaluate(()=>{
        const state={
          voices:[] as Array<{name:string;lang:string;localService:boolean}>,
          spoken:[] as Array<{text:string;rate:number;voice:string}>,
          audioUrls:[] as string[],
          failSpeech:false,
          silentEnd:false,
          cancelled:0,
        };
        // Native utterance.voice requires a browser-created SpeechSynthesisVoice.
        // Stub speechSynthesis and Audio so this test exercises fallback ordering offline.
        Object.defineProperty(window,"SpeechSynthesisUtterance",{configurable:true,value:class {
          text:string;rate=1;pitch=1;lang="";voice:unknown=null;onstart?:()=>void;onend?:()=>void;onerror?:()=>void;
          constructor(text:string){this.text=text;}
        }});
        Object.defineProperty(window,"speechSynthesis",{configurable:true,value:{
          speaking:false,
          pending:false,
          getVoices:()=>state.voices,
          cancel:()=>{state.cancelled++;},
          speak:(u:SpeechSynthesisUtterance)=>{
            if(state.failSpeech){queueMicrotask(()=>u.onerror?.({} as SpeechSynthesisErrorEvent));return;}
            if(state.silentEnd){queueMicrotask(()=>u.onend?.({} as SpeechSynthesisEvent));return;}
            state.spoken.push({text:u.text,rate:u.rate,voice:u.voice?.name??""});
            queueMicrotask(()=>{u.onstart?.({} as SpeechSynthesisEvent);u.onend?.({} as SpeechSynthesisEvent);});
          },
        }});
        Object.defineProperty(window,"Audio",{configurable:true,value:class {
          src="";currentTime=0;playbackRate=1;paused=true;ended=false;onended:(()=>void)|null=null;onerror:(()=>void)|null=null;
          play(){state.audioUrls.push(this.src);this.paused=false;queueMicrotask(()=>{this.ended=true;this.onended?.();});return Promise.resolve();}
          pause(){this.paused=true;}
        }});
        Object.assign(window,{__listeningState:state});
      });
      await page.addScriptTag({content:code});
      await page.getByRole("heading",{name:"Luyện nghe tiếng Anh"}).waitFor();
      await audit("intensive");
      await page.getByRole("button",{name:"Mở lời thoại & bản dịch"}).click();
      await page.getByText("When will the new office chairs arrive?",{exact:true}).waitFor();
      await page.getByRole("button",{name:"Chép chính tả",exact:true}).click();
      const input=page.getByLabel("Nội dung bạn nghe được");
      expect(await page.getByRole("img",{name:"Người nói",exact:true}).count()).toBe(1);
      expect(await page.getByRole("img",{name:/Minh họa bối cảnh/}).count()).toBe(0);
      await input.waitFor();
      expect(await page.getByRole("button",{name:"Mở lời thoại & bản dịch"}).count()).toBe(0);
      await audit("dictation");
      expect(await page.getByText("When will the new office chairs arrive?",{exact:true}).count()).toBe(0);
      // 1. No English browser voice -> falls back cleanly to /api/audio/tts with sample text.
      await page.getByRole("button",{name:"Nghe đoạn audio"}).click();
      await expect.poll(()=>page.evaluate(()=>(window as unknown as {__listeningState:{audioUrls:string[]}}).__listeningState.audioUrls)).toEqual(["/api/audio/tts?text=When%20will%20the%20new%20office%20chairs%20arrive%3F"]);
      // 2. Remote English voice exists, but speechSynthesis errors -> falls back to /api/audio/tts.
      await page.evaluate(()=>{const s=(window as unknown as {__listeningState:{voices:unknown[];failSpeech:boolean;audioUrls:string[]}}).__listeningState;s.voices.push({name:"Remote",lang:"en-US",localService:false});s.failSpeech=true;s.audioUrls=[];});
      await page.getByRole("button",{name:"Nghe đoạn audio"}).click();
      await expect.poll(()=>page.evaluate(()=>(window as unknown as {__listeningState:{audioUrls:string[]}}).__listeningState.audioUrls)).toEqual(["/api/audio/tts?text=When%20will%20the%20new%20office%20chairs%20arrive%3F"]);
      // 3. Silent speechSynthesis completion (onend without onstart) -> falls back to /api/audio/tts.
      await page.evaluate(()=>{const s=(window as unknown as {__listeningState:{failSpeech:boolean;silentEnd:boolean;audioUrls:string[]}}).__listeningState;s.failSpeech=false;s.silentEnd=true;s.audioUrls=[];});
      await page.getByRole("button",{name:"Nghe đoạn audio"}).click();
      await expect.poll(()=>page.evaluate(()=>(window as unknown as {__listeningState:{audioUrls:string[]}}).__listeningState.audioUrls)).toEqual(["/api/audio/tts?text=When%20will%20the%20new%20office%20chairs%20arrive%3F"]);
      // 4. Local English voice exists -> preferred over remote voice with zero extra /api/audio/tts calls.
      await page.evaluate(()=>{const s=(window as unknown as {__listeningState:{voices:unknown[];failSpeech:boolean;silentEnd:boolean;audioUrls:string[]}}).__listeningState;s.voices.push({name:"Local English",lang:"en-GB",localService:true});s.failSpeech=false;s.silentEnd=false;s.audioUrls=[];});
      await page.getByRole("button",{name:"0.85x"}).click();
      await page.getByRole("button",{name:"Nghe đoạn audio"}).click();
      const {spoken,audioUrls}=await page.evaluate(()=>(window as unknown as {__listeningState:{spoken:unknown[];audioUrls:string[]}}).__listeningState);
      expect(spoken).toEqual([{text:"When will the new office chairs arrive?",rate:.85,voice:"Local English"}]);
      expect(audioUrls).toEqual([]);
      await input.fill("When will the new chairs arrive?");
      await page.getByRole("button",{name:"Đối chiếu bài gõ"}).click();
      await page.getByText("Khớp 6/7 · Thay 0 · Thiếu 1 · Thừa 0",{exact:true}).waitFor();
      await page.getByText("− office (thiếu)",{exact:true}).waitFor();
      await page.getByRole("button",{name:"Ẩn lời thoại"}).waitFor();await audit("dictation-graded");
      await page.getByRole("button",{name:"Thử lại câu này"}).click();
      expect(await input.inputValue()).toBe("");
      expect(await page.getByRole("button",{name:"Mở lời thoại & bản dịch"}).count()).toBe(0);
      await page.getByRole("button",{name:"Nghe hiểu",exact:true}).click();
      expect(await page.getByRole("button",{name:"Mở lời thoại & bản dịch"}).count()).toBe(0);
      await page.getByRole("button",{name:"A. By Thursday afternoon.",exact:true}).click();
      await page.getByRole("button",{name:"Kiểm tra đáp án"}).click();
      await page.getByText("1/1 câu đúng trong bài mẫu.").waitFor();
      await page.getByRole("img",{name:"Minh họa bối cảnh: Hỏi thời gian giao hàng"}).waitFor();await audit("quiz-graded");
      await page.getByText("Đổi bài mẫu · Part 2",{exact:true}).press("Enter");
      await page.getByLabel("Dạng bài").selectOption("3");
      await page.getByText("Đổi bài mẫu · Part 3",{exact:true}).press("Enter");
      await page.getByRole("button",{name:"Nói nhại",exact:true}).click();
      await page.getByRole("button",{name:"Ẩn lời thoại"}).waitFor();await audit("shadowing");
      await page.getByRole("button",{name:"Đánh dấu đã tự luyện"}).click();
      await page.getByText("1/3 câu đã tự đánh dấu trong phiên.").waitFor();
      await page.getByRole("button",{name:"Câu nghe tiếp theo"}).click();
      await page.getByText("Câu 2/3",{exact:true}).waitFor();
      expect(requests).toEqual([]);
    }finally{await context.close();}
  },45000);
});

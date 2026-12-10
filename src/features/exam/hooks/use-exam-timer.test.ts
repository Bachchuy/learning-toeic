import { it, expect } from "vitest";
import { bundleBrowserHarness, launchTestChromium } from "../../../../tests/helpers/chromium-react-harness";

it("exam timer counts elapsed time, fires once, pauses and resets", async () => {
  const code = await bundleBrowserHarness(`
    import React,{useState} from "react";
    import {createRoot} from "react-dom/client";
    import {useExamTimer} from "./src/features/exam/hooks/use-exam-timer";
    function App(){
      const [paused,setPaused]=useState(false);
      const [calls,setCalls]=useState(0);
      const {timeLeft,resetTimer}=useExamTimer({durationMinutes:0.1,isPaused:paused,onTimeUp:()=>setCalls(n=>n+1)});
      return <><output id="time">{timeLeft}</output><output id="calls">{calls}</output><button id="pause" onClick={()=>setPaused(v=>!v)}>Pause</button><button id="reset" onClick={resetTimer}>Reset</button></>;
    }
    createRoot(document.getElementById("root")!).render(<React.StrictMode><App/></React.StrictMode>);
  `);
  const browser = await launchTestChromium();
  try {
    const page = await browser.newPage();
    await page.clock.install();
    await page.setContent('<div id="root"></div>');
    await page.addScriptTag({content:code});
    await page.locator("#time").waitFor();
    await page.clock.runFor(2200);
    expect(Number(await page.locator("#time").textContent())).toBeLessThanOrEqual(4);
    await page.locator("#pause").click();
    const paused = await page.locator("#time").textContent();
    await page.clock.runFor(8000);
    expect(await page.locator("#time").textContent()).toBe(paused);
    expect(await page.locator("#calls").textContent()).toBe("0");
    await page.locator("#pause").click();
    await page.clock.fastForward(8000);
    await page.waitForFunction(()=>document.getElementById("calls")?.textContent==="1");
    expect(await page.locator("#time").textContent()).toBe("0");
    await page.clock.runFor(2000);
    expect(await page.locator("#calls").textContent()).toBe("1");
    await page.locator("#reset").click();
    expect(Number(await page.locator("#time").textContent())).toBeGreaterThan(0);
    await page.clock.fastForward(8000);
    await page.waitForFunction(()=>document.getElementById("calls")?.textContent==="2");
  } finally { await browser.close(); }
}, 20000);

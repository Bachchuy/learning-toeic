import {describe,it,expect} from "vitest";
import {encodeGuidedEvent,replayGuidedEvents,parseGuidedCheckpoints,restoreGuidedCheckpoint,upsertGuidedCheckpoint,validGuidedHref,type GuidedCheckpoint,type CheckpointEvent} from "./guided-continuity";
import type {GuidedWord} from "./guided-vocab";
const words:GuidedWord[]=[{id:"1",word:"hotel",meaning:"khách sạn",topic:"Travel"}];
const href="/vocab/guided?start=1&source=saved&topic=Travel&size=5&page=1";
const fingerprint="a".repeat(64);
const events:CheckpointEvent[]=["advance","reveal","known","missed","advance"];
const record:GuidedCheckpoint={href,fingerprint,updatedAt:1,events,completed:true,count:1,correct:0};
describe("guided continuity",()=>{
 it("replays learn, meaning and first recall without storing free text",()=>{
  expect(encodeGuidedEvent({type:"recall",answer:"private input"},words[0])).toBe("missed");
  expect(encodeGuidedEvent({type:"recall",answer:" HOTEL "},words[0])).toBe("correct");
  expect(replayGuidedEvents(events,words)).toMatchObject({phase:"summary",recallCorrect:[false],meaningKnown:[true]});
  expect(replayGuidedEvents([...events,"retry","correct","advance"],words)).toMatchObject({phase:"summary",recallCorrect:[false],retryCorrect:[true]});
 });
 it("rejects impossible transitions, duplicate reveals and replay beyond limit",()=>{
  expect(replayGuidedEvents(["correct"],words)).toBeNull();
  expect(replayGuidedEvents(["advance","reveal","reveal"],words)).toBeNull();
  expect(replayGuidedEvents(Array(201).fill("advance"),words)).toBeNull();
 });
 it("validates local href, record bounds and fingerprint against current content",()=>{
  expect(validGuidedHref(href)).toBe(true);
  for(const invalid of ["https://evil.test","//evil.test","/vocab/guided?start=1","/vocab/guided?start=1&source=saved&topic=&size=500&page=1",href+"&page=2"])expect(validGuidedHref(invalid)).toBe(false);
  expect(parseGuidedCheckpoints(JSON.stringify([record]))).toEqual([record]);
  expect(parseGuidedCheckpoints(JSON.stringify([{...record,events:["free text"]}]))).toEqual([]);
  expect(parseGuidedCheckpoints("broken")).toEqual([]);
  expect(restoreGuidedCheckpoint([record],href,fingerprint,words)?.state.phase).toBe("summary");
  expect(restoreGuidedCheckpoint([record],href,"b".repeat(64),words)).toBeNull();
  expect(restoreGuidedCheckpoint([{...record,correct:1}],href,fingerprint,words)).toBeNull();
 });
 it("keeps only 30 recent groups and replaces the same group",()=>{
  const many=Array.from({length:30},(_,i)=>({...record,href:href.replace("page=1","page="+(i+1))}));
  const next=upsertGuidedCheckpoint(many,{...record,href:href.replace("page=1","page=31")});
  expect(next).toHaveLength(30);expect(next[0].href).toContain("page=31");
  expect(upsertGuidedCheckpoint(many,{...record,updatedAt:2})[0].updatedAt).toBe(2);
  expect(upsertGuidedCheckpoint(many,{...record,updatedAt:2})).toHaveLength(30);
 });
});

import {describe,it,expect,vi,beforeEach} from "vitest";
import {CURATED_DECKS} from "@/data/curated-decks";
import {makeCloze} from "@/core/contextual-cloze";
const mocks=vi.hoisted(()=>({auth:vi.fn(),cookies:vi.fn()}));
vi.mock("@/shared/auth",()=>({getOptionalUser:mocks.auth}));
vi.mock("next/headers",()=>({cookies:mocks.cookies}));
import {gradeContextualAction} from "./contextual-actions";
describe("contextual grading boundary",()=>{
 beforeEach(()=>{mocks.auth.mockReset().mockResolvedValue({user:{id:"synthetic"}});mocks.cookies.mockReset().mockResolvedValue({get:()=>({value:"false"})});});
 it("rejects invalid payload before authentication",async()=>{
  for(const [deck,id,answer] of [["essential-600",-1,"x"],["essential-600",1.5,"x"],["essential-600",0,"x".repeat(151)]] as const)expect((await gradeContextualAction(deck,id,answer)).ok).toBe(false);
  expect(mocks.auth).not.toHaveBeenCalled();
 });
 it("requires authentication and respects IT scope",async()=>{
  mocks.auth.mockResolvedValueOnce({user:null});
  expect((await gradeContextualAction("essential-600",0,"x")).ok).toBe(false);
  expect((await gradeContextualAction("it-vocab",0,"x")).ok).toBe(false);
 });
 it("grades only source-derived eligible items without a DB client",async()=>{
  const deck=CURATED_DECKS[0],index=deck.items.findIndex((item,i)=>!!makeCloze(item,i));
  const item=makeCloze(deck.items[index],index)!;
  expect(await gradeContextualAction(deck.id,index,item.target)).toMatchObject({ok:true,feedback:{correct:true,target:item.target,sentence:item.sentence}});
  expect(await gradeContextualAction(deck.id,index,"")).toMatchObject({ok:true,feedback:{correct:false}});
  expect((await gradeContextualAction("unknown",0,"x")).ok).toBe(false);
  expect((await gradeContextualAction(deck.id,999999,"x")).ok).toBe(false);
 });
});

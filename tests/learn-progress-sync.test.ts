import {describe,it,expect,vi,beforeEach} from "vitest";
const mocks=vi.hoisted(()=>({auth:vi.fn(),from:vi.fn(),eq:vi.fn(),select:vi.fn(),insert:vi.fn(),update:vi.fn(),maybeSingle:vi.fn()}));
vi.mock("@/shared/auth",()=>({getOptionalUser:mocks.auth}));
import {readCloudProgress,saveCloudProgress} from "@/features/learn/lib/progress-sync-actions";
const snapshot={word_form:{solved:{"wf-position-noun-1":{isCorrect:true,selectedIndex:2}},recallMode:false}};
const raw=JSON.stringify(snapshot);
const row={snapshot,revision:2,updated_at:"2026-12-12T00:00:00.000Z"};
beforeEach(()=>{
 vi.clearAllMocks();
 const query={eq:mocks.eq,select:mocks.select,insert:mocks.insert,update:mocks.update,maybeSingle:mocks.maybeSingle};
 for(const fn of [mocks.eq,mocks.select,mocks.insert,mocks.update,mocks.from])fn.mockReturnValue(query);
 mocks.auth.mockResolvedValue({user:{id:"account-a"},supabase:{from:mocks.from}});
 mocks.maybeSingle.mockResolvedValue({data:row,error:null});
});
describe("account snapshot server boundary",()=>{
 it("checks session ownership before any table access",async()=>{
  expect((await readCloudProgress("account-b")).ok).toBe(false);
  expect((await saveCloudProgress("account-b",raw,0)).ok).toBe(false);
  expect(mocks.from).not.toHaveBeenCalled();
 });
 it("reads only own row and returns canonical data",async()=>{
  expect(await readCloudProgress("account-a")).toEqual({ok:true,cloud:{snapshot,revision:2,updatedAt:row.updated_at}});
  expect(mocks.eq).toHaveBeenCalledWith("id","account-a");
 });
 it("creates a snapshot only if there is no expected revision",async()=>{
  expect((await saveCloudProgress("account-a",raw,0)).ok).toBe(true);
  expect(mocks.insert).toHaveBeenCalledWith({id:"account-a",snapshot});
  expect(mocks.update).not.toHaveBeenCalled();
 });
 it("uses optimistic revision and owner filters for updates",async()=>{
  expect((await saveCloudProgress("account-a",raw,1)).ok).toBe(true);
  expect(mocks.update).toHaveBeenCalledWith({snapshot});
  expect(mocks.eq).toHaveBeenCalledWith("id","account-a");
  expect(mocks.eq).toHaveBeenCalledWith("revision",1);
 });
 it("detects revision conflict or concurrent first insert",async()=>{
  mocks.maybeSingle.mockResolvedValue({data:null,error:null});
  expect(await saveCloudProgress("account-a",raw,1)).toMatchObject({ok:false,conflict:true});
  mocks.maybeSingle.mockResolvedValue({data:null,error:{code:"23505"}});
  expect(await saveCloudProgress("account-a",raw,0)).toMatchObject({ok:false,conflict:true});
 });
 it("rejects malformed or oversized progress before database writes",async()=>{
  for(const invalid of ["null","[]",'{"word_form":{"solved":{"x":{"isCorrect":true}}}}',"x".repeat(500001)])expect((await saveCloudProgress("account-a",invalid,0)).ok).toBe(false);
  expect((await saveCloudProgress("account-a",raw,-1)).ok).toBe(false);
  expect(mocks.from).not.toHaveBeenCalled();
 });
 it("returns a safe failure on network or missing migration",async()=>{
  mocks.maybeSingle.mockResolvedValue({data:null,error:{code:"42P01",message:"private DB details"}});
  const result=await readCloudProgress("account-a");
  expect(result.ok).toBe(false);
  expect(JSON.stringify(result)).not.toContain("private DB details");
 });
});

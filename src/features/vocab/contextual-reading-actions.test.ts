import {describe,it,expect,vi,beforeEach} from "vitest";
const mocks=vi.hoisted(()=>({auth:vi.fn()}));
vi.mock("@/shared/auth",()=>({getOptionalUser:mocks.auth}));
import {gradeContextualReadingAction} from "./contextual-reading-actions";
describe("reading action boundary",()=>{
 beforeEach(()=>mocks.auth.mockReset().mockResolvedValue({user:{id:"synthetic"}}));
 it("rejects unauthenticated, malformed and wrong-passage submissions",async()=>{
  mocks.auth.mockResolvedValueOnce({user:null});
  expect((await gradeContextualReadingAction("delivery-email","de-1","Inform")).ok).toBe(false);
  expect((await gradeContextualReadingAction("access-notice","de-1","Inform")).ok).toBe(false);
  expect((await gradeContextualReadingAction("delivery-email","de-1","invalid")).ok).toBe(false);
 });
 it("returns exact evidence after a listed choice",async()=>{
  expect(await gradeContextualReadingAction("delivery-email","de-1","Inform")).toMatchObject({ok:true,feedback:{correct:true,answer:"Inform",evidence:"Please notify the sales team of the change before noon today."}});
  expect(await gradeContextualReadingAction("delivery-email","de-1","Pay")).toMatchObject({ok:true,feedback:{correct:false}});
 });
});

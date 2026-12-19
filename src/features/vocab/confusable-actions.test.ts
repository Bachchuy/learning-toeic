import {describe,it,expect,vi,beforeEach} from "vitest";
const mocks=vi.hoisted(()=>({auth:vi.fn()}));
vi.mock("@/shared/auth",()=>({getOptionalUser:mocks.auth}));
import {gradeConfusableAction} from "./confusable-actions";
describe("confusable server boundary",()=>{
 beforeEach(()=>{mocks.auth.mockReset().mockResolvedValue({user:{id:"synthetic"}});});
 it("blocks unauthenticated requests and rejects invalid group/choice",async()=>{
  mocks.auth.mockResolvedValueOnce({user:null});
  expect((await gradeConfusableAction("affect-effect","ae-1","affect")).ok).toBe(false);
  expect((await gradeConfusableAction("affect-effect","ae-1","unknown")).ok).toBe(false);
  expect((await gradeConfusableAction("rise-raise","ae-1","affect")).ok).toBe(false);
 });
 it("returns feedback only after valid submission",async()=>{
  expect(await gradeConfusableAction("affect-effect","ae-1","affect")).toMatchObject({ok:true,feedback:{correct:true,answer:"affect"}});
  expect(await gradeConfusableAction("affect-effect","ae-1","effect")).toMatchObject({ok:true,feedback:{correct:false,answer:"affect"}});
 });
});

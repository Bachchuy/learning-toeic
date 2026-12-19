import {describe,it,expect} from "vitest";
import {reviewWorkload,isScheduledDue} from "./review-workload";
describe("review workload",()=>{
 it("separates new, due states, later today and seven calendar days in Vietnam",()=>{
  const now=Date.parse("2026-12-13T16:30:00Z");
  const w=reviewWorkload([{state:0,due:"2020-01-01"},{state:1,due:"2026-12-13T16:30:00Z"},{state:2,due:"2020-01-01"},{state:3,due:"2020-01-01"},{state:2,due:"2026-12-13T16:59:59Z"},{state:2,due:"2026-12-13T17:00:00Z"},{state:3,due:"2026-12-20T16:59:59Z"},{state:2,due:"2026-12-20T17:00:00Z"},{state:2,due:"invalid"},{state:99,due:"2020-01-01"}],now);
  expect(w).toMatchObject({newCount:1,dueCount:3,learning:1,review:1,relearning:1,laterToday:1});
  expect(w.days.map(d=>d.count)).toEqual([1,0,0,0,0,0,1]);expect(w.days[0].date).toBe("2026-12-14");
  expect(isScheduledDue({state:0,due:"2020-01-01"},now)).toBe(false);
 });
 it("does not count missing or invalid dates as due",()=>{expect(isScheduledDue({state:2},0)).toBe(false);expect(reviewWorkload([],0).dueCount).toBe(0);});
});

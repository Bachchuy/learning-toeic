import {describe,it,expect} from "vitest";
import {buildActivityDays,calendarWindow,summarizeActivity,parseExamParts,classifyExamScores} from "./learning-analytics";
describe("learning analytics",()=>{
  const now=new Date("2026-12-10T17:05:00Z");
  it("uses Vietnam calendar midnight and includes today",()=>{
    expect(calendarWindow(now,2)).toEqual({start:"2026-12-09T17:00:00.000Z",end:"2026-12-10T17:05:00.000Z"});
    const days=buildActivityDays([{answered_at:"2026-12-10T16:59:59Z",is_correct:true}],[{reviewed_at:"2026-12-10T17:00:00Z"}],now,2);
    expect(days.map(d=>[d.date,d.count,d.correct,d.reviewCount])).toEqual([["2026-12-10",1,1,0],["2026-12-11",0,0,1]]);
  });
  it("preserves volumes beyond the PostgREST page size and separates review events",()=>{
    const attempts=Array.from({length:1005},(_,i)=>({answered_at:"2026-12-10T16:00:00Z",is_correct:i<800}));
    const total=summarizeActivity(buildActivityDays(attempts,[{reviewed_at:"2026-12-10T16:00:00Z"}],now));
    expect(total).toEqual({count:1005,correct:800,reviews:1,activeDays:1,accuracy:80});
  });
  it("ignores invalid, future and out-of-window events",()=>{
    expect(summarizeActivity(buildActivityDays(["invalid","2026-12-10T18:00:00Z","2025-01-01"].map(answered_at=>({answered_at,is_correct:true})),[],now))).toEqual({count:0,correct:0,reviews:0,activeDays:0,accuracy:null});
  });
  it("does not imply 0% accuracy for review-only learning",()=>{
    expect(summarizeActivity(buildActivityDays([],[{reviewed_at:"2026-12-10T16:00:00Z"}],now)).accuracy).toBeNull();
  });
  it("validates part counts and skips missing/invalid values",()=>{
    expect(parseExamParts({part1:{correct:2,total:6},part2:{correct:8,total:7},part5:{correct:0,total:30},part7:{correct:0,total:0}})).toEqual([{part:1,correct:2,total:6},{part:5,correct:0,total:30}]);
  });
  it("never invents a missing section score",()=>{
    expect(classifyExamScores(350,0,undefined)).toEqual({mode:"reading",readingScore:350,listeningScore:null});
    expect(classifyExamScores(0,5,"listening")).toEqual({mode:"listening",readingScore:null,listeningScore:5});
    expect(classifyExamScores(0,null,undefined)).toEqual({mode:"unknown",readingScore:null,listeningScore:null});
  });
  it("keeps explicit section mode and valid full scores",()=>{
    expect(classifyExamScores(5,400,"listening").readingScore).toBeNull();
    expect(classifyExamScores(350,420,undefined)).toEqual({mode:"full",readingScore:350,listeningScore:420});
  });
});

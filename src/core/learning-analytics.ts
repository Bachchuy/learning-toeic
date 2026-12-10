/** Calendar analytics: keep attempt and FSRS review units separate. */
const DAY_MS = 86400000;
export interface ActivityDay {
  date: string;
  dayLabel: string;
  fullDateFormatted: string;
  count: number;
  correct: number;
  reviewCount: number;
  isToday: boolean;
}
export interface ActivityAttempt { answered_at: string; is_correct: boolean }
export interface ActivityReview { reviewed_at: string }
export function vietnamDate(date: Date): string {
  return date.toLocaleDateString("en-CA", {timeZone:"Asia/Ho_Chi_Minh"});
}
export function calendarWindow(now: Date, days: number): {start:string;end:string} {
  const first = vietnamDate(new Date(now.getTime()-(days-1)*DAY_MS));
  return {start:new Date(first+"T00:00:00+07:00").toISOString(),end:now.toISOString()};
}
export function buildActivityDays(attempts: readonly ActivityAttempt[], reviews: readonly ActivityReview[], now:Date, days=14): ActivityDay[] {
  const result: ActivityDay[]=[];
  const map=new Map<string,ActivityDay>();
  const names=["CN","T2","T3","T4","T5","T6","T7"];
  for(let i=days-1;i>=0;i--){
    const date=vietnamDate(new Date(now.getTime()-i*DAY_MS));
    const [,month,day]=date.split("-");
    const item:ActivityDay={date,dayLabel:i===0?"Hôm nay":names[new Date(date+"T12:00:00+07:00").getUTCDay()],fullDateFormatted:`${Number(day)}/${Number(month)}`,count:0,correct:0,reviewCount:0,isToday:i===0};
    map.set(date,item);result.push(item);
  }
  const find=(timestamp:string)=>{
    const date=new Date(timestamp);
    return Number.isFinite(date.getTime())&&date<=now?map.get(vietnamDate(date)):undefined;
  };
  for(const a of attempts){const day=find(a.answered_at);if(day){day.count++;if(a.is_correct)day.correct++;}}
  for(const r of reviews){const day=find(r.reviewed_at);if(day)day.reviewCount++;}
  return result;
}
export function summarizeActivity(days:readonly ActivityDay[]) {
  const totals=days.reduce((a,d)=>({count:a.count+d.count,correct:a.correct+d.correct,reviews:a.reviews+d.reviewCount,activeDays:a.activeDays+Number(d.count>0||d.reviewCount>0)}),{count:0,correct:0,reviews:0,activeDays:0});
  return {...totals,accuracy:totals.count>0?Math.round(totals.correct/totals.count*100):null};
}
export interface ExamPartMetric { part:number; correct:number; total:number }
export interface ExamAnalyticsItem {
  id:string; date:string; title:string; mode:"reading"|"listening"|"full"|"unknown";
  readingScore:number|null; listeningScore:number|null; parts:ExamPartMetric[];
}
export function parseExamParts(raw:unknown):ExamPartMetric[] {
  if(!raw||typeof raw!=="object")return [];
  const entries=raw as Record<string,unknown>;
  return Array.from({length:7},(_,i)=>i+1).flatMap(part=>{
    const val=entries["part"+part];
    if(!val||typeof val!=="object")return [];
    const {correct,total}=val as Record<string,unknown>;
    if(typeof correct!=="number"||typeof total!=="number"||!Number.isInteger(correct)||!Number.isInteger(total)||total<=0||correct<0||correct>total)return [];
    return [{part,correct,total}];
  });
}
export function parseSectionScore(raw:unknown):number|null {
  return typeof raw==="number"&&Number.isInteger(raw)&&raw>=5&&raw<=495?raw:null;
}
/** Return recorded scores, never fill absent sections with 5 or sum separate exams. */
export function classifyExamScores(reading:unknown,listening:unknown,mode:unknown) {
  const readingScore=parseSectionScore(reading),listeningScore=parseSectionScore(listening);
  if(mode==="reading")return {mode:"reading" as const,readingScore,listeningScore:null};
  if(mode==="listening")return {mode:"listening" as const,readingScore:null,listeningScore};
  if(readingScore!==null&&listeningScore!==null)return {mode:"full" as const,readingScore,listeningScore};
  if(readingScore!==null)return {mode:"reading" as const,readingScore,listeningScore:null};
  if(listeningScore!==null)return {mode:"listening" as const,readingScore:null,listeningScore};
  return {mode:"unknown" as const,readingScore:null,listeningScore:null};
}

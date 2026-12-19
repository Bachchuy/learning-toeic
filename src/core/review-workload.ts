export type WorkloadCard={state?:number;due?:string|Date|null};
export function isNewReviewCard(card:WorkloadCard|null|undefined){return card?.state===0;}
export function isScheduledDue(card:WorkloadCard|null|undefined,now:number){
  return !!card&&[1,2,3].includes(card.state??-1)&&!!card.due&&new Date(card.due).getTime()<=now;
}
const DAY=86400000;
export function reviewWorkload(cards:WorkloadCard[],now:number){
  const start=Math.floor((now+7*3600000)/DAY)*DAY-7*3600000;
  const days=Array.from({length:7},(_,i)=>({date:new Date(start+(i+1)*DAY+7*3600000).toISOString().slice(0,10),count:0}));
  const result={newCount:0,dueCount:0,learning:0,review:0,relearning:0,laterToday:0,days};
  for(const c of cards){
    if(isNewReviewCard(c)){result.newCount++;continue;}
    if(![1,2,3].includes(c.state??-1)||!c.due)continue;
    const due=new Date(c.due).getTime();
    if(!Number.isFinite(due))continue;
    if(isScheduledDue(c,now)){
      result.dueCount++;
      if(c.state===1)result.learning++;
      if(c.state===2)result.review++;
      if(c.state===3)result.relearning++;
    }else{
      const day=Math.floor((due-start)/DAY);
      if(day===0)result.laterToday++;
      else if(day>=1&&day<=7)days[day-1].count++;
    }
  }
  return result;
}
export type ReviewWorkload=ReturnType<typeof reviewWorkload>;

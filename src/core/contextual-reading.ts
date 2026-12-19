export type ReadingWord={word:string;meaning:string;sourceIndex:number};
export type ContextQuestion={id:string;stem:string;options:string[];correct:string;reason:string;evidence:string};
export type ContextPassage={id:string;kind:string;title:string;paragraphs:string[];words:ReadingWord[];questions:ContextQuestion[]};
export type ReadingPrompt=Pick<ContextQuestion,"id"|"stem"|"options">;
export type ReadingLesson=Pick<ContextPassage,"id"|"kind"|"title"|"paragraphs">;
export type ReadingFeedback={correct:boolean;answer:string;reason:string;evidence:string};
export type ReadingResult={ok:true;feedback:ReadingFeedback}|{ok:false;error:string};
export function readingProjection(p:ContextPassage){
 const lesson:ReadingLesson={id:p.id,kind:p.kind,title:p.title,paragraphs:p.paragraphs};
 const prompts:ReadingPrompt[]=p.questions.map(({id,stem,options})=>({id,stem,options}));
 return {lesson,prompts};
}
export function gradeReading(p:ContextPassage,id:string,choice:string):ReadingFeedback|null{
 const q=p.questions.find(q=>q.id===id);
 if(!q||!q.options.includes(choice))return null;
 return {correct:choice===q.correct,answer:q.correct,reason:q.reason,evidence:q.evidence};
}

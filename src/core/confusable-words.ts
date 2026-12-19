export type ContrastWord={word:string;pos:string;meaning:string;pattern:string;example:string;translation:string};
export type ContrastQuestion={id:string;sentence:string;options:string[];correct:string;reason:string};
export type ContrastGroup={id:string;title:string;focus:string;note:string;words:ContrastWord[];sources:{label:string;url:string}[];questions:ContrastQuestion[]};
export type ContrastPrompt=Omit<ContrastQuestion,"correct"|"reason">;
export type ContrastFeedback={correct:boolean;answer:string;reason:string};
export type ContrastResult={ok:true;feedback:ContrastFeedback}|{ok:false;error:string};
export function contrastPrompts(group:ContrastGroup):ContrastPrompt[]{
 return group.questions.map(({id,sentence,options})=>({id,sentence,options}));
}
export function gradeContrast(group:ContrastGroup,id:string,choice:string):ContrastFeedback|null{
 const q=group.questions.find(q=>q.id===id);
 if(!q||!q.options.includes(choice))return null;
 return {correct:q.correct===choice,answer:q.correct,reason:q.reason};
}

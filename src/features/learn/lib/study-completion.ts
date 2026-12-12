import {buildLessonMicroModules,getGrammarLessonByCode,type LessonMicroModule} from "@/core/grammarLessons";
import {buildStudyScreens} from "./lesson-flow";
import type {TopicLearnProgress} from "./learn-progress-storage";
export const moduleKey=(mod:LessonMicroModule)=>"part-"+mod.index;
export function getStudyModuleStats(mod:LessonMicroModule,progress?:TopicLearnProgress){
 const attempted=mod.exercises.filter(e=>progress?.solved[e.id]!==undefined).length;
 const correct=mod.exercises.filter(e=>progress?.solved[e.id]?.isCorrect===true).length;
 const confirmed=progress?.confirmedModules?.[moduleKey(mod)]===true;
 return {attempted,correct,total:mod.exercises.length,confirmed,completed:confirmed&&attempted===mod.exercises.length};
}
export function getStudyTopicStats(modules:LessonMicroModule[],progress?:TopicLearnProgress){
 const parts=modules.map(m=>getStudyModuleStats(m,progress));
 const completed=parts.filter(p=>p.completed).length;
 const attempted=parts.reduce((n,p)=>n+p.attempted,0),correct=parts.reduce((n,p)=>n+p.correct,0),total=parts.reduce((n,p)=>n+p.total,0);
 return {parts,completed,totalParts:parts.length,attempted,correct,total,isComplete:parts.length>0&&completed===parts.length,firstIncomplete:parts.findIndex(p=>!p.completed)};
}
export function getStudyStatsByTag(tag:string,progress?:TopicLearnProgress){
 const lesson=getGrammarLessonByCode(tag);
 return getStudyTopicStats(lesson?buildLessonMicroModules(lesson):[],progress);
}

export function getStudyResumePath(tag:string,progress?:TopicLearnProgress):string{
 const lesson=getGrammarLessonByCode(tag),base="/learn/"+tag;
 if(!lesson)return base;
 const modules=buildLessonMicroModules(lesson),stats=getStudyTopicStats(modules,progress);
 const pos=progress?.position;
 if(pos&&modules[pos.part]&&!stats.parts[pos.part].completed){
  const screens=buildStudyScreens(lesson,modules[pos.part],pos.part===modules.length-1);
  if(screens.some(s=>s.id===pos.step||(s.kind==="content"&&s.legacyIds?.includes(pos.step))))return base+"?part="+(pos.part+1)+"&step="+encodeURIComponent(pos.step);
 }
 return stats.firstIncomplete>=0?base+"?part="+(stats.firstIncomplete+1):base;
}

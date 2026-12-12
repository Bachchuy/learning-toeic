import type { GrammarLesson, LessonMicroModule, TenseComparison } from "@/core/grammarLessons";
import type { LessonPracticeExercise } from "@/core/lessonExerciseUtils";
import { getModuleTutorEntries,getTutorRuleAnchor,type TutorStep } from "./lesson-tutor";
import {getExercisePrerequisite,WORD_FORMATION_BRIDGE} from "./exercise-prerequisites";

export type StudyExample={en:string;vi?:string;highlight?:string};
type Example=StudyExample;
export type StudyScreen=
 | {kind:"content";id:string;title:string;label:string;body?:string;formula?:string;example?:Example;examples?:Example[];notes?:string[];tip?:string;legacyIds?:string[];contrast?:TenseComparison;sequenceIndex?:number;trapIndex?:number}
 | {kind:"comparison";id:string;title:string;label:string;pair:[string,string];row:{aspect:string;tenseA:string;tenseB:string}}
 | {kind:"pair";id:string;title:string;label:string;a:Example;b:Example;body:string;pair:[string,string]}
 | {kind:"tutor";id:string;title:string;label:string;question:TutorStep}
 | {kind:"lab"|"overview"|"finish";id:string;title:string;label:string}
 | {kind:"exercise";id:string;title:string;label:string;exercise:LessonPracticeExercise;index:number};
export const comparisonGroups={present:["pres_cont_vs_pres_simp","pres_perf_cont_vs_pres_perf"],past:["pres_perf_vs_past_simp","past_cont_vs_past_simp","past_perf_vs_past_perf_cont"],future:["will_vs_be_going_to","future_cont_vs_future_perf"]};
export function buildStudyScreens(lesson:GrammarLesson,mod:LessonMicroModule,last:boolean):StudyScreen[]{
 const screens:StudyScreen[]=[];
 const add=(id:string,title:string,body?:string,formula?:string,example?:Example,notes?:string[],label="Lý thuyết")=>screens.push({kind:"content",id,title,label,body,formula,example,notes});
 if(mod.section){
  if(mod.section.description)add("intro",mod.titleVi,mod.section.description);
  mod.section.rules.forEach((r,i)=>{
   screens.push({kind:"content",id:"rule-"+i,title:r.title,label:"Quy tắc",body:r.explanation,formula:r.formula,examples:r.examples,notes:r.signals,tip:r.tip,legacyIds:[...r.examples.slice(1).map((_,j)=>"rule-"+i+"-example-"+j),"rule-"+i+"-notes"]});
    const contextual=getModuleTutorEntries(lesson.tagCode,mod).filter(e=>getTutorRuleAnchor(lesson.tagCode,mod,e.id)==="rule-"+i);
    contextual.forEach(({id,question})=>screens.push({kind:"tutor",id,title:"Vận dụng ngay",label:"Hỏi đáp",question}));
  });
 }else if(mod.kind==="summary_practice"){
  lesson.cheatSheet.forEach((s,i)=>add("signal-"+i,s.signal,s.rule,undefined,{en:s.example},undefined,"Ôn dấu hiệu"));
  lesson.traps.forEach((t,i)=>lesson.tensesDetail?screens.push({kind:"content",id:"trap-"+i,title:t.title,label:"Sửa lỗi",trapIndex:i}):screens.push({kind:"pair",id:"trap-"+i,title:t.title,label:"Sửa lỗi",pair:["Cách dùng sai","Cách dùng đúng"],a:{en:t.badExample},b:{en:t.goodExample},body:t.trapDescription+" "+t.correctRule}));
 }else if(mod.kind==="tenses_sequence"){
  lesson.tensesDetail?.sequenceRules.forEach((s,i)=>{
   screens.push({kind:"content",id:"sequence-"+i,sequenceIndex:i,title:s.pattern,label:"Phối hợp thì",body:s.ruleVi,examples:[{en:s.exampleEn,vi:s.exampleVi},...(s.extraExamples??[])],tip:s.trapNote,legacyIds:[...(s.extraExamples??[]).map((_,j)=>"sequence-"+i+"-example-"+j),"sequence-"+i+"-note"]});
  });
 }else if(lesson.tensesDetail && mod.tensesGroup && mod.tensesGroup!=="sequence"){
  const group=mod.tensesGroup;
  lesson.tensesDetail.tenses.filter(t=>t.group===group).forEach(t=>{
   screens.push({kind:"content",id:t.id+"-form",title:t.nameVi,label:"Bản chất và cấu trúc",legacyIds:[t.id+"-negative",t.id+"-question"]});
   t.usages.forEach((u,i)=>add(t.id+"-usage-"+i,u.context,[u.explanation,u.contextNote].filter(Boolean).join(" "),undefined,{en:u.exampleEn,vi:u.exampleVi},undefined,t.nameVi));
   if(t.id==="present_perfect")add("duration","Từ lúc nào và trong bao lâu?",undefined,undefined,undefined,undefined,"For và since");
   add(t.id+"-notes",t.nameVi,[t.stativeVerbNote,t.toeicTip].filter(Boolean).join(" "),undefined,undefined,t.signals,"Dấu hiệu và lưu ý");
   for(const {id,question} of getModuleTutorEntries(lesson.tagCode,mod).filter(e=>e.id==="tutor-tense-"+t.id))screens.push({kind:"tutor",id,title:"Vận dụng "+t.nameVi,label:"Hỏi đáp",question});
   if(t.id==="present_simple"){
    for(const {id,question} of getModuleTutorEntries(lesson.tagCode,mod).filter(e=>e.id==="tutor-0"||e.id.startsWith("tutor-present-simple-")))screens.push({kind:"tutor",id,title:"Vận dụng Hiện tại đơn",label:"Hỏi đáp",question});
   }
  });
  lesson.tensesDetail.tenseComparisons?.filter(c=>comparisonGroups[group].includes(c.id)).forEach(c=>{
   // Preserve bookmarks to every former row, pair and tip on the combined screen.
   screens.push({kind:"content",id:c.id+"-intro",title:c.title,label:"Đối chiếu",contrast:c,
    legacyIds:[...c.table.map((_,i)=>c.id+"-row-"+i),...(c.examplePairs??[]).map((_,i)=>c.id+"-pair-"+i),c.id+"-trap"]});
  });
 }
 if(!screens.length)add("intro",mod.titleVi,lesson.coreRule.definition);
 if(lesson.tagCode==="word_form"&&mod.kind==="summary_practice"){
  add("word-formation-bridge",WORD_FORMATION_BRIDGE.title,WORD_FORMATION_BRIDGE.body,undefined,undefined,undefined,"Chuẩn bị tự điền");
 }
 const prerequisites=getExercisePrerequisite(lesson.tagCode,mod);
 if(prerequisites)add("practice-prerequisite",prerequisites.title,prerequisites.body,undefined,undefined,undefined,"Chuẩn bị tự luyện");
 let mixedIndex=0;
 getModuleTutorEntries(lesson.tagCode,mod).filter(e=>!screens.some(s=>s.id===e.id)).forEach(({id,question},i)=>{const mixed=id.startsWith("tutor-mixed-");screens.push({kind:"tutor",id,title:mixed?"Phân biệt từ loại · Câu "+(++mixedIndex)+"/4":i===0?"Học cùng gia sư":"Vận dụng cùng gia sư",label:mixed?"Luyện tổng hợp":"Hỏi đáp",question});});
 if(last){
  screens.push({kind:"lab",id:"lab",title:"Thực hành tương tác",label:"Bổ trợ"},{kind:"overview",id:"overview",title:"Minh họa tổng quan",label:"Bổ trợ"});
 }
 const orderedExercises=lesson.tagCode==="word_form"?[...mod.exercises].sort((a,b)=>Number(a.kind==="fill_blank")-Number(b.kind==="fill_blank")):mod.exercises;
 orderedExercises.forEach((exercise,index)=>screens.push({kind:"exercise",id:"exercise-"+exercise.id,title:"Câu "+(index+1)+"/"+mod.exercises.length,label:"Tự luyện",exercise,index}));
 screens.push({kind:"finish",id:"finish",title:last?"Kết thúc chủ điểm":"Kết thúc học phần",label:"Tổng kết"});
 return screens;
}
export function parseStudyStep(search:string,screens:StudyScreen[]):number{
 const id=new URLSearchParams(search).get("step");
 return Math.max(0,screens.findIndex(s=>s.id===id||(s.kind==="content"&&id!==null&&s.legacyIds?.includes(id))));
}

import type { GrammarLesson, LessonMicroModule } from "@/core/grammarLessons";
import type { LessonPracticeExercise } from "@/core/lessonExerciseUtils";
import { getTenseDemo } from "./playground";
import { getModuleTutorEntries,type TutorStep } from "./lesson-tutor";

export type StudyExample={en:string;vi?:string;highlight?:string};
type Example=StudyExample;
export type StudyScreen=
 | {kind:"content";id:string;title:string;label:string;body?:string;formula?:string;example?:Example;examples?:Example[];notes?:string[];tip?:string;legacyIds?:string[]}
 | {kind:"comparison";id:string;title:string;label:string;pair:[string,string];row:{aspect:string;tenseA:string;tenseB:string}}
 | {kind:"pair";id:string;title:string;label:string;a:Example;b:Example;body:string;pair:[string,string]}
 | {kind:"tutor";id:string;title:string;label:string;question:TutorStep}
 | {kind:"lab"|"overview"|"finish";id:string;title:string;label:string}
 | {kind:"exercise";id:string;title:string;label:string;exercise:LessonPracticeExercise;index:number};
const groups={present:["pres_cont_vs_pres_simp","pres_perf_cont_vs_pres_perf"],past:["pres_perf_vs_past_simp","past_cont_vs_past_simp","past_perf_vs_past_perf_cont"],future:["will_vs_be_going_to"]};
export function buildStudyScreens(lesson:GrammarLesson,mod:LessonMicroModule,last:boolean):StudyScreen[]{
 const screens:StudyScreen[]=[];
 const add=(id:string,title:string,body?:string,formula?:string,example?:Example,notes?:string[],label="Lý thuyết")=>screens.push({kind:"content",id,title,label,body,formula,example,notes});
 if(mod.section){
  if(mod.section.description)add("intro",mod.titleVi,mod.section.description);
  mod.section.rules.forEach((r,i)=>{
   screens.push({kind:"content",id:"rule-"+i,title:r.title,label:"Quy tắc",body:r.explanation,formula:r.formula,examples:r.examples,notes:r.signals,tip:r.tip,legacyIds:[...r.examples.slice(1).map((_,j)=>"rule-"+i+"-example-"+j),"rule-"+i+"-notes"]});
  });
 }else if(mod.kind==="summary_practice"){
  lesson.cheatSheet.forEach((s,i)=>add("signal-"+i,s.signal,s.rule,undefined,{en:s.example},undefined,"Ôn dấu hiệu"));
  lesson.traps.forEach((t,i)=>screens.push({kind:"pair",id:"trap-"+i,title:t.title,label:"Sửa lỗi",pair:["Cách dùng sai","Cách dùng đúng"],a:{en:t.badExample},b:{en:t.goodExample},body:t.trapDescription+" "+t.correctRule}));
 }else if(mod.kind==="tenses_sequence"){
  lesson.tensesDetail?.sequenceRules.forEach((s,i)=>{
   screens.push({kind:"content",id:"sequence-"+i,title:s.pattern,label:"Phối hợp thì",body:s.ruleVi,examples:[{en:s.exampleEn,vi:s.exampleVi},...(s.extraExamples??[])],tip:s.trapNote,legacyIds:[...(s.extraExamples??[]).map((_,j)=>"sequence-"+i+"-example-"+j),"sequence-"+i+"-note"]});
  });
 }else if(lesson.tensesDetail && mod.tensesGroup && mod.tensesGroup!=="sequence"){
  const group=mod.tensesGroup;
  lesson.tensesDetail.tenses.filter(t=>t.group===group).forEach(t=>{
   const sample=getTenseDemo(t.id,"affirmative");
   add(t.id+"-form",t.nameVi,sample?.context,t.formula.affirmative,sample,undefined,"Khẳng định");
   for(const [form,label] of [["negative","Phủ định"],["question","Nghi vấn"]] as const){const demo=getTenseDemo(t.id,form);add(t.id+"-"+form,t.nameVi,demo?.context,t.formula[form],demo,undefined,label);}
   t.usages.forEach((u,i)=>add(t.id+"-usage-"+i,u.context,[u.explanation,u.contextNote].filter(Boolean).join(" "),undefined,{en:u.exampleEn,vi:u.exampleVi},undefined,t.nameVi));
   add(t.id+"-notes",t.nameVi,[t.stativeVerbNote,t.toeicTip].filter(Boolean).join(" "),undefined,undefined,t.signals,"Dấu hiệu và lưu ý");
  });
  lesson.tensesDetail.tenseComparisons?.filter(c=>groups[group].includes(c.id)).forEach(c=>{
   add(c.id+"-intro",c.title,c.explanation,undefined,undefined,undefined,"Đối chiếu");
   c.table.forEach((row,i)=>screens.push({kind:"comparison",id:c.id+"-row-"+i,title:c.title,label:"Đối chiếu",pair:c.pair,row}));
   c.examplePairs?.forEach((e,i)=>screens.push({kind:"pair",id:c.id+"-pair-"+i,title:e.context,label:"Đối chiếu",pair:c.pair,a:e.exampleA,b:e.exampleB,body:e.insight}));
   if(c.toeicTrap)add(c.id+"-trap",c.title,c.toeicTrap,undefined,undefined,undefined,"Lưu ý");
  });
 }
 if(!screens.length)add("intro",mod.titleVi,lesson.coreRule.definition);
 let mixedIndex=0;
 getModuleTutorEntries(lesson.tagCode,mod).forEach(({id,question},i)=>{const mixed=id.startsWith("tutor-mixed-");screens.push({kind:"tutor",id,title:mixed?"Phân biệt từ loại · Câu "+(++mixedIndex)+"/4":i===0?"Học cùng gia sư":"Vận dụng cùng gia sư",label:mixed?"Luyện tổng hợp":"Hỏi đáp",question});});
 if(last){
  screens.push({kind:"lab",id:"lab",title:"Thực hành tương tác",label:"Bổ trợ"},{kind:"overview",id:"overview",title:"Minh họa tổng quan",label:"Bổ trợ"});
 }
 mod.exercises.forEach((exercise,index)=>screens.push({kind:"exercise",id:"exercise-"+exercise.id,title:"Câu "+(index+1)+"/"+mod.exercises.length,label:"Tự luyện",exercise,index}));
 screens.push({kind:"finish",id:"finish",title:last?"Kết thúc chủ điểm":"Kết thúc học phần",label:"Tổng kết"});
 return screens;
}
export function parseStudyStep(search:string,screens:StudyScreen[]):number{
 const id=new URLSearchParams(search).get("step");
 return Math.max(0,screens.findIndex(s=>s.id===id||(s.kind==="content"&&id!==null&&s.legacyIds?.includes(id))));
}

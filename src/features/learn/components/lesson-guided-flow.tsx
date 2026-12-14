"use client";

import {LearnSaveNotice} from "./learn-save-notice";

import {useEffect,useMemo,useRef,useState} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,BookOpen,Lightbulb,CheckCircle2,AlertCircle} from "lucide-react";
import type {GrammarLesson,LessonMicroModule} from "@/core/grammarLessons";
import {parseLessonPart} from "@/core/lesson-navigation";
import type {getRoadmapContextByTag} from "@/core/roadmap";
import {useLearnTopicProgress,useProgressDraft} from "../lib/learn-progress-storage";
import {getStudyTopicStats,moduleKey} from "../lib/study-completion";
import {buildStudyScreens,parseStudyStep,type StudyScreen,type StudyExample} from "../lib/lesson-flow";
import type {TutorStep} from "../lib/lesson-tutor";
import {TutorSentence} from "./tutor-sentence";
import {InlineEnglish,type InlineEnglishMode} from "./inline-english";
import {SEMANTIC_ROLES,getRuleFocusSpans} from "@/core/lessonSemanticRoles";
import {GrammarFormula} from "./grammar-formula";
import {VoiceTransformStudy,ParticipleContrastStudy} from "./voice-transform-study";
import {GrammarDiscoveryStudy,getDiscoveryKey} from "./grammar-discovery-study";
import {DiscoveryTransfer} from "./discovery-transfer";
import {PedagogyPrimer} from "./pedagogy-primer";
import {LESSON_SEMANTIC_ANNOTATIONS} from "@/core/lessonSemanticAnnotations";
import {PresentSimpleStudy,PresentSimpleHabitTimeline} from "./present-simple-study";
import {PresentContinuousNotes} from "./present-continuous-notes";
import {DurationStudy,SequenceStudy,TenseContrast,TenseTrap} from "./tense-situations";
import {TenseMatrixStudy,TenseOverviewMatrix} from "./tense-matrix";
import {WordFamilyExample} from "./word-family-example";
import {WordFormSuffixRecap,WordFormTrap} from "./word-form-recap";
import {getSuffixRecap,getWordFormTrap} from "@/core/wordFormRecap";
import {getWordFamily,WORD_FAMILY_RULE} from "@/core/wordFamilyExamples";
import {HighlightedExample,RecallableTranslation,SemanticLegend} from "./lesson-highlights-context";
import {GrammarConceptPreview} from "./grammar-concept-preview";
import {LessonPracticeLab} from "./lesson-practice-lab";
import {GuidedExercise} from "./lesson-exercise-card";

const secondary="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border-input bg-white px-3 text-sm font-semibold text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40";
const primary="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40";

function Example({example,recallMode,rule}:{example:{en:string;vi?:string;highlight?:string};recallMode:boolean;rule?:string}){
 const spans=getRuleFocusSpans(rule,example.en);
 if(rule===WORD_FAMILY_RULE&&getWordFamily(example.en))return <WordFamilyExample example={example.en} recallMode={recallMode}/>;
 return <div className="space-y-2 rounded-xl border border-border-default bg-bg-page p-3 sm:p-4"><p lang="en" className="break-words text-lg font-semibold leading-relaxed text-text-primary sm:text-xl"><HighlightedExample text={example.en} explicitHighlight={example.highlight} semanticSpans={spans}/></p><SemanticLegend text={example.en} semanticSpans={spans}/>{example.vi&&<RecallableTranslation textVi={example.vi} recallMode={recallMode}/>}</div>;
}

// Each worked example has an independent near-transfer question.
type RecognitionPractice={sentence:string;question:string;choices:readonly string[];correct:number;prep:string;complement:string;role:"noun"|"ing";why:string;hint:string};
const prepositionExamples:Record<string,{focus:string;why:string;roles:[string,string];practice:RecognitionPractice}>={
 "Thank you for your warm hospitality during our visit.":{focus:"for your warm hospitality",why:"For đi với cụm danh từ your warm hospitality; hospitality là danh từ trung tâm.",roles:["for","your warm hospitality"],practice:{sentence:"We apologize for the unexpected delay.",question:"Cụm nào làm bổ ngữ cho giới từ for?",choices:["We","apologize","the unexpected delay"],correct:2,prep:"for",complement:"the unexpected delay",role:"noun",why:"For đi với cụm danh từ the unexpected delay; delay là danh từ trung tâm.",hint:"Tìm cụm từ đứng sau for, không phải chủ ngữ hoặc động từ chính."}},
 "The two parties agreed to a settlement in their contract dispute.":{focus:"to a settlement",why:"To là giới từ trong agree to something; a settlement là cụm danh từ, với settlement là danh từ trung tâm.",roles:["to","a settlement"],practice:{sentence:"The committee objected to the proposed fee.",question:"Cụm nào làm bổ ngữ cho giới từ to?",choices:["the proposed fee","The committee","objected"],correct:0,prep:"to",complement:"the proposed fee",role:"noun",why:"Trong object to something, to là giới từ; the proposed fee là cụm danh từ làm bổ ngữ, fee là danh từ trung tâm.",hint:"Xác định cụm danh từ theo sau to trong câu mới."}},
 "Before engaging in a new business, it is important to do thorough research.":{focus:"Before engaging",why:"Before đi với cụm V-ing engaging in a new business. Engaging là dạng -ing của engage, không phải danh từ thường.",roles:["Before","engaging in a new business"],practice:{sentence:"Before signing the contract, read the terms carefully.",question:"Cụm V-ing nào làm bổ ngữ cho before?",choices:["read the terms","signing the contract","carefully"],correct:1,prep:"Before",complement:"signing the contract",role:"ing",why:"Before đi với cụm V-ing signing the contract; signing là dạng -ing của sign.",hint:"Tìm cụm bắt đầu bằng động từ dạng -ing ngay sau before."}}
};
function RecognitionSentence({practice,reveal}:{practice:RecognitionPractice;reveal:boolean}){
 if(!reveal)return <p lang="en" className="text-base font-semibold leading-relaxed">{practice.sentence}</p>;
 const p=practice.sentence.indexOf(practice.prep),pEnd=p+practice.prep.length,c=practice.sentence.indexOf(practice.complement,pEnd),cEnd=c+practice.complement.length;
 const prep=SEMANTIC_ROLES.preposition,complement=SEMANTIC_ROLES[practice.role];
 return <div className="space-y-1"><p lang="en" className="text-base font-semibold leading-relaxed">{practice.sentence.slice(0,p)}<mark data-grammar-role="preposition" style={{color:prep.ink,backgroundColor:prep.bg}} className="rounded-sm underline underline-offset-4">{practice.prep}</mark>{practice.sentence.slice(pEnd,c)}<mark data-grammar-role={practice.role} style={{color:complement.ink,backgroundColor:complement.bg}} className="rounded-sm underline underline-offset-4">{practice.complement}</mark>{practice.sentence.slice(cEnd)}</p><p className="text-xs text-text-secondary">{practice.prep} — Giới từ · {practice.complement} — {practice.role==="noun"?"Cụm danh từ":"Cụm V-ing"}</p></div>;
}
function ExampleStudy({examples,recallMode,initialIndex=0,rule,onIndexChange}:{examples:StudyExample[];recallMode:boolean;initialIndex?:number;rule?:string;onIndexChange?:(i:number)=>void}){
 const [index,setIndex]=useState(Math.min(initialIndex,examples.length-1));
 const [choice,setChoice]=useState<number|null>(null);
 const ex=examples[index],analysis=Object.hasOwn(prepositionExamples,ex.en)?prepositionExamples[ex.en]:undefined;
 const practice=analysis?.practice;
 const isFamily=rule===WORD_FAMILY_RULE;
 return <div className="space-y-3">
  <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-text-secondary">{isFamily?"HỌ TỪ":"VÍ DỤ"} {index+1}/{examples.length}</p>{examples.length>1&&<div role="group" aria-label="Chọn ví dụ" className="flex max-w-full flex-wrap gap-1">{examples.map((_,i)=><button key={i} type="button" aria-label={isFamily?"Họ từ "+getWordFamily(examples[i].en)?.name:"Ví dụ "+(i+1)} aria-pressed={i===index} onClick={()=>{setIndex(i);onIndexChange?.(i);setChoice(null)}} className={"min-h-11 min-w-11 rounded-lg border px-2 text-sm font-semibold "+(i===index?"border-primary bg-primary-subtle text-primary":"border-border-default bg-white text-text-secondary")}>{isFamily?getWordFamily(examples[i].en)?.name:i+1}</button>)}</div>}</div>
  <Example key={index} example={analysis?{...ex,highlight:analysis.focus}:ex} recallMode={recallMode} rule={rule}/>
  {analysis&&<div className="space-y-3">
   <div className="flex flex-wrap items-center gap-2 text-sm"><span className="rounded-lg bg-primary-subtle px-3 py-2 font-semibold text-primary">{analysis.roles[0]}<span className="block text-xs font-normal">Giới từ</span></span><span aria-hidden="true">+</span><span className="rounded-lg border border-border-default bg-bg-page px-3 py-2 font-semibold">{analysis.roles[1]}<span className="block text-xs font-normal text-text-secondary">{analysis.roles[0]==="Before"?"Cụm V-ing":"Cụm danh từ"}</span></span></div>
   <p className="border-l-2 border-primary pl-3 text-sm leading-relaxed"><strong>Vì sao? </strong>{analysis.why}</p>
   {practice&&<details key={index} className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Thử tự nhận diện</summary><div className="space-y-2 pb-3" data-recognition-practice>
    <p className="text-xs font-medium text-text-secondary">Câu mới · Cùng quy tắc</p>
    <RecognitionSentence practice={practice} reveal={choice===practice.correct}/>
    <p className="text-sm">{practice.question}</p>
    <div role="group" aria-label="Nhận diện cấu trúc" className="flex flex-wrap gap-2">{practice.choices.map((word,i)=><button key={i} type="button" aria-pressed={choice===i} disabled={choice===practice.correct} onClick={()=>setChoice(i)} data-result={choice===i?(choice===practice.correct?"correct":"retry"):choice===practice.correct?"inactive":"idle"} className={secondary+" study-answer"}>{word}{choice===i&&(choice===practice.correct?<CheckCircle2 className="study-check size-5 shrink-0" aria-hidden="true"/>:<AlertCircle className="size-4 shrink-0" aria-hidden="true"/>)}</button>)}</div>
    {choice!==null&&<div role="status" data-result={choice===practice.correct?"correct":"retry"} className="study-feedback rounded-lg border p-3 text-sm leading-relaxed"><p className="flex items-center gap-2 font-semibold">{choice===practice.correct?<CheckCircle2 className="size-5 shrink-0" aria-hidden="true"/>:<AlertCircle className="size-4 shrink-0" aria-hidden="true"/>}{choice===practice.correct?"Chính xác!":"Chưa đúng. Hãy thử lại."}</p><p className="mt-1">{choice===practice.correct?practice.why:practice.hint}</p></div>}
    {choice===practice.correct&&<button type="button" className={secondary} onClick={()=>setChoice(null)}>Làm lại câu này</button>}
   </div></details>}

  </div>}
 </div>;
}

type TutorResponse={choice:number|null;hint:boolean;revealed:boolean};
const emptyResponse:TutorResponse={choice:null,hint:false,revealed:false};
function TutorQuestion({question,response,onChange,inlineEnglish=false}:{question:TutorStep;response:TutorResponse;onChange:(r:TutorResponse)=>void;inlineEnglish?:InlineEnglishMode}){
 const {choice,hint,revealed}=response;
 const done=choice===question.correct||revealed;
 return <div className="space-y-3">
  <div className="rounded-xl bg-bg-page p-3"><TutorSentence question={question} showSolution={done}/></div>
  <p className="font-medium"><InlineEnglish text={question.prompt} enabled={inlineEnglish}/></p>
  <div role="group" aria-label="Câu trả lời của bạn" className="grid gap-2">{question.choices.map((option,i)=><button key={i} type="button" aria-pressed={choice===i} disabled={done} onClick={()=>onChange({...response,choice:i})} data-result={revealed?(i===question.correct?"review":"inactive"):choice===i?(done?"correct":"retry"):done?"inactive":"idle"} className={secondary+" study-answer !justify-start text-left py-2"}><span className="min-w-0 flex-1">{String.fromCharCode(65+i)}. {option.label}</span>{!revealed&&done&&choice===i?<CheckCircle2 className="study-check size-5 shrink-0" aria-hidden="true"/>:!revealed&&choice===i?<AlertCircle className="size-5 shrink-0" aria-hidden="true"/>:null}</button>)}</div>
  {choice!==null&&<div role="status" data-result={revealed?"review":done?"correct":"retry"} className="study-feedback space-y-1 rounded-lg border border-border-default bg-bg-page p-3 text-sm leading-relaxed"><p className="flex items-center gap-2 font-semibold">{!revealed&&(done?<CheckCircle2 className="size-5 shrink-0" aria-hidden="true"/>:<AlertCircle className="size-5 shrink-0" aria-hidden="true"/>)}{revealed?"Cách giải mẫu":done?"Chính xác!":"Chưa đúng, hãy thử lại"}</p><p><InlineEnglish text={question.choices[revealed?question.correct:choice].feedback} enabled={inlineEnglish}/></p>{revealed&&<p>Đáp án: {question.choices[question.correct].label}</p>}</div>}
  {!done&&<div className="flex flex-wrap gap-2"><button type="button" onClick={()=>onChange({...response,hint:true})} disabled={hint} className={secondary}><Lightbulb size={16} aria-hidden="true"/> Gợi ý</button>{choice!==null&&<button type="button" className={secondary} onClick={()=>onChange({...response,revealed:true})}>Xem cách giải</button>}</div>}
  {hint&&!done&&<p role="status" className="text-sm leading-relaxed text-text-secondary"><InlineEnglish text={question.hint} enabled={inlineEnglish}/></p>}
  <p className="text-xs text-text-secondary">Hỏi đáp bổ trợ · Không tính điểm.</p>
 </div>;
}
function TheoryScreen({screen,recallMode,legacyStep,inlineEnglish=false,tagCode}:{tagCode:string;screen:Extract<StudyScreen,{kind:"content"|"comparison"|"pair"}>;recallMode:boolean;legacyStep?:string|null;inlineEnglish?:InlineEnglishMode}){
 const [exampleIndex,setExampleIndex]=useState(legacyStep?.includes("-example-")?Number(legacyStep.split("-example-").at(-1))+1:0);
 if(screen.kind==="content"&&screen.contrast)return <TenseContrast comp={screen.contrast} recallMode={recallMode}/>;
 if(screen.kind==="content"&&screen.id==="duration")return <DurationStudy recallMode={recallMode}/>;
 if(screen.kind==="content"&&screen.id==="present_continuous-notes")return <PresentContinuousNotes recallMode={recallMode}/>;
 if(screen.kind==="content"&&screen.id==="present_simple-form")return <PresentSimpleStudy key={legacyStep??"default"} recallMode={recallMode} legacyStep={legacyStep}/>;
 if(screen.kind==="comparison")return <div className="space-y-3"><p className="font-semibold">{screen.row.aspect}</p><div className="grid gap-3 sm:grid-cols-2">{[screen.row.tenseA,screen.row.tenseB].map((v,i)=><div key={i} className="space-y-2 rounded-lg border border-border-default bg-bg-page p-3"><p className="text-sm font-semibold text-primary">{screen.pair[i]}</p><p className="text-sm leading-relaxed">{v}</p></div>)}</div></div>;
 if(screen.kind==="pair"&&getWordFormTrap(screen.a.en,screen.b.en))return <WordFormTrap bad={screen.a.en} good={screen.b.en}/>;
 if(screen.kind==="pair")return <div className="space-y-3"><div className="grid gap-2 sm:grid-cols-2">{[screen.a,screen.b].map((ex,i)=><div key={i} className="space-y-1"><p className="text-xs font-semibold text-text-secondary">{screen.pair[i]}</p><Example example={ex} recallMode={recallMode}/></div>)}</div><p className="text-sm leading-relaxed"><InlineEnglish text={screen.body} enabled={inlineEnglish}/></p></div>;
 const examples=screen.examples??(screen.example?[screen.example]:[]);
 const activeExample=examples[Math.min(exampleIndex,examples.length-1)];
 const exampleRoles=activeExample?(getRuleFocusSpans(screen.title,activeExample.en)??LESSON_SEMANTIC_ANNOTATIONS[activeExample.en]??[]).map(span=>span.role).filter(role=>role!=="infinitive"&&role!=="possessive"):[];
 const voiceGroup=tagCode==="passive_voice"?screen.formula?.startsWith("am/is/are + V3")?"simple":screen.formula?.startsWith("have/has/had + been")?"aspect":screen.formula?.startsWith("modal (can")?"modal":undefined:undefined;
 const participleMode=tagCode==="participles"&&screen.formula?.startsWith("V-ed + NOUN")?true:tagCode==="participles"&&screen.formula?.startsWith("V-ing + NOUN")?false:undefined;
 return <div className="space-y-4">{screen.body&&<div className="space-y-3">{screen.body.split(/\n\s*\n/).map((paragraph,i)=><p key={i} className="text-base leading-relaxed"><InlineEnglish text={paragraph} enabled={inlineEnglish}/></p>)}</div>}{screen.formula&&!screen.examples?.every(e=>Object.hasOwn(prepositionExamples,e.en))&&<div className="space-y-2 rounded-lg border border-border-default bg-bg-page p-3"><p className="text-xs font-semibold text-text-secondary">{screen.title===WORD_FAMILY_RULE?"Bốn nhóm từ":"Cấu trúc"}</p><GrammarFormula formula={screen.formula} exampleRoles={exampleRoles}/></div>}{screen.id==="present_simple-usage-1"&&<PresentSimpleHabitTimeline/>}{screen.example&&(getSuffixRecap(screen.title,screen.example.en)?<WordFormSuffixRecap signal={screen.title} example={screen.example.en}/>:<Example example={screen.example} recallMode={recallMode}/>)}
 {voiceGroup&&<VoiceTransformStudy key={voiceGroup} group={voiceGroup}/>}
  {screen.examples?.length?<ExampleStudy examples={screen.examples} onIndexChange={setExampleIndex} rule={screen.title} recallMode={recallMode} initialIndex={legacyStep?.includes("-example-")?Number(legacyStep.split("-example-").at(-1))+1:0}/>:null}
 {participleMode!==undefined&&<ParticipleContrastStudy key={String(participleMode)} passive={participleMode}/>}
 {getDiscoveryKey(tagCode,screen.formula)&&<GrammarDiscoveryStudy key={getDiscoveryKey(tagCode,screen.formula)} activityKey={getDiscoveryKey(tagCode,screen.formula)!}/>}
 {voiceGroup&&<DiscoveryTransfer key={"voice-"+voiceGroup} activityKey={"voice-"+voiceGroup}/>}
 {participleMode!==undefined&&<DiscoveryTransfer key={participleMode?"participle-passive":"participle-active"} activityKey={participleMode?"participle-passive":"participle-active"}/>}
 {tagCode==="tenses"&&screen.id==="present_simple-usage-1"&&<DiscoveryTransfer activityKey="tense"/>}
 {screen.notes?.length||screen.tip?<details className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Dấu hiệu và lưu ý</summary><div className="space-y-2 pb-3">{screen.tip&&<p className="text-sm leading-relaxed"><InlineEnglish text={screen.tip} enabled={inlineEnglish}/></p>}<div className="flex flex-wrap gap-2">{screen.notes?.map((n,i)=><span key={i} className="rounded-md border border-border-default bg-bg-page px-2 py-1 text-sm"><InlineEnglish text={n} enabled={inlineEnglish==="tense"?"tense":false}/></span>)}</div></div></details>:null}</div>;
}

export function LessonGuidedFlow({lesson,modules,roadmapContext,search,onNavigate,onReference}:{
 lesson:GrammarLesson;modules:LessonMicroModule[];roadmapContext:ReturnType<typeof getRoadmapContextByTag>;search:string;
 onNavigate:(part:number,step?:string)=>void;onReference:()=>void;
}){
 const part=parseLessonPart(search,modules.length),mod=modules[part]??modules[0];
 const screens=useMemo(()=>buildStudyScreens(lesson,mod,part===modules.length-1),[lesson,mod,part,modules.length]);
 const index=parseStudyStep(search,screens),screen=screens[index];
 const step=new URLSearchParams(search).get("step");
 const sequenceIndex=screen.kind==="content"?screen.sequenceIndex:undefined;
 const rule=sequenceIndex!==undefined?lesson.tensesDetail?.sequenceRules[sequenceIndex]:undefined;
 const trap=screen.kind==="content"&&screen.trapIndex!==undefined?lesson.traps[screen.trapIndex]:undefined;
 const matrixTense=screen.kind==="content"&&screen.id!=="present_simple-form"?lesson.tensesDetail?.tenses.find(t=>screen.id===t.id+"-form"):undefined;
 const {solved,recallMode,setRecallMode,recordExerciseResult,clearExerciseResult,confirmedModules,confirmModule,savePosition}=useLearnTopicProgress(lesson.tagCode);
 const draft = useProgressDraft();
 const title=useRef<HTMLHeadingElement>(null),pane=useRef<HTMLDivElement>(null);
 const [responses,setResponses]=useState<Record<string,TutorResponse>>({});
 const response=responses[screen.id]??emptyResponse;
 const menu=useRef<HTMLDetailsElement>(null);
 const first=useRef(true);
 useEffect(()=>{if(first.current){first.current=false;return;}if(menu.current)menu.current.open=false;pane.current?.scrollTo({top:0,behavior:"instant"});title.current?.focus({preventScroll:true});},[part,index]);
 useEffect(()=>{if(step&&screens.some(s=>s.id===step||(s.kind==='content'&&s.legacyIds?.includes(step))))savePosition({part,step});},[part,step,screens,savePosition]);
 const isLast=index===screens.length-1;
 const unanswered=screen.kind==="exercise"&&!solved[screen.exercise.id]||screen.kind==="tutor"&&response.choice!==screen.question.correct&&!response.revealed;
 const optional=screen.kind==="lab"||screen.kind==="overview";
 const done=mod.exercises.filter(e=>e.id in solved).length,correct=mod.exercises.filter(e=>solved[e.id]?.isCorrect).length;
 const total=modules.reduce((n,m)=>n+m.exercises.length,0),totalDone=modules.reduce((n,m)=>n+m.exercises.filter(e=>e.id in solved).length,0);
 const study=getStudyTopicStats(modules,{solved,recallMode,confirmedModules});
 const current=study.parts[part];
 const firstMissing=mod.exercises.find(e=>!solved[e.id]);
 function move(delta:number){
  const n=index+delta;
  if(n>=0&&n<screens.length){onNavigate(part,screens[n].id);return;}
  if(n<0&&part>0){const previous=buildStudyScreens(lesson,modules[part-1],false);onNavigate(part-1,previous.at(-1)?.id);}
  else if(n>=screens.length&&part<modules.length-1)onNavigate(part+1);
 }
 return <article data-guided-study data-guided-topic={lesson.tagCode} data-guided-part={part+1} data-guided-screen={screen.id} className="mx-auto flex h-dvh max-w-3xl flex-col gap-1.5 sm:gap-2 overflow-hidden px-3 pt-2 sm:px-6 sm:pt-3">
  <header className="shrink-0 space-y-0.5 sm:space-y-1">
   <LearnSaveNotice/>
   <div className="flex items-center justify-between gap-2">
    <Link href="/learn" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-text-secondary"><ArrowLeft size={16} aria-hidden="true"/> Lộ trình</Link>
    <button type="button" onClick={onReference} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary"><BookOpen size={16} aria-hidden="true"/> Tra cứu toàn bài</button>
   </div>
   <h1 className="break-words text-lg font-bold leading-snug sm:text-xl">{lesson.titleVi}</h1>
   <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-text-secondary"><span>Học phần {part+1}/{modules.length}</span><span>Đoạn {index+1}/{screens.length}</span><span>{totalDone}/{total} câu đã làm · {study.completed}/{study.totalParts} phần xong</span></div>
   <div role="progressbar" aria-label="Vị trí trong học phần" aria-valuemin={0} aria-valuemax={screens.length} aria-valuenow={index+1} className="h-1.5 overflow-hidden rounded-full bg-bg-muted"><div className="h-full rounded-full bg-primary" style={{width:((index+1)/screens.length*100)+"%"}}/></div>
   <details ref={menu} className="relative text-sm"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-text-secondary">Mục lục và tùy chọn</summary><div className="absolute z-10 max-h-[55dvh] w-full space-y-2 overflow-y-auto rounded-xl border border-border-input bg-white p-3 shadow-sm">
    <label className="block text-xs font-semibold text-text-secondary">Chọn học phần<select aria-label="Chọn học phần" value={part} onChange={e=>onNavigate(Number(e.target.value))} className="mt-1 min-h-11 w-full rounded-lg border border-border-input bg-white px-2 text-base">{modules.map((m,i)=><option key={i} value={i}>{study.parts[i].completed?"✓ ":""}{m.partNumber}. {m.titleVi}</option>)}</select></label>
    <label className="block text-xs font-semibold text-text-secondary">Đến đoạn<select aria-label="Đến đoạn" value={screen.id} onChange={e=>onNavigate(part,e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-border-input bg-white px-2 text-base">{screens.map((s,i)=><option key={s.id} value={s.id}>{i+1}. {s.label}: {s.title}</option>)}</select></label>
    {lesson.tensesDetail&&<details className="rounded-lg border border-border-default px-2"><summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">Ma trận 12 thì</summary><TenseOverviewMatrix tenses={lesson.tensesDetail.tenses} current={screen.id} onSelect={(p,s)=>{if(menu.current)menu.current.open=false;onNavigate(p,s)}}/></details>}
    <button type="button" aria-pressed={recallMode} className={secondary} onClick={()=>setRecallMode(!recallMode)}>{recallMode?"Hiện bản dịch":"Ẩn bản dịch"}</button>
   </div></details>
  </header>
  <div ref={pane} tabIndex={0} role="region" aria-label="Nội dung đoạn học" className="min-h-0 flex-1 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:outline-primary">
   <div className="flex min-h-full flex-col py-1 sm:py-3"><div className={"w-full rounded-2xl border border-border-default bg-white "+(screen.kind==="exercise"?"space-y-2 p-3 sm:p-5":matrixTense||rule||trap||screen.kind==="content"&&screen.contrast?"space-y-2 p-3 sm:space-y-3 sm:p-5":"space-y-4 p-4 sm:p-6")} key={part+":"+screen.id}>
    <p className="text-xs font-semibold text-primary">{screen.kind==="exercise"?"Tự luyện":screen.label}</p>
    <h2 ref={title} tabIndex={-1} className="break-words text-xl font-bold leading-snug !outline-none sm:text-2xl">{lesson.tensesDetail&&screen.id.startsWith("signal-")?<span lang="en">{screen.title}</span>:lesson.tensesDetail&&screen.title.startsWith("Used to")?<InlineEnglish text={screen.title} enabled="tense"/>:screen.title}</h2>
    {part===0&&index===0&&<PedagogyPrimer tagCode={lesson.tagCode} recallMode={recallMode}/>}
     {rule&&sequenceIndex!==undefined&&<SequenceStudy key={step} rule={rule} index={sequenceIndex} recallMode={recallMode} initial={step?.includes("-example-")?Number(step.split("-").at(-1))+1:0}/>}
    {trap&&<TenseTrap trap={trap}/>}
    {matrixTense&&<TenseMatrixStudy tense={matrixTense} key={new URLSearchParams(search).get("step")??screen.id} legacyStep={new URLSearchParams(search).get("step")} recallMode={recallMode}/>}
    {!matrixTense&&!rule&&!trap&&(screen.kind==="content"||screen.kind==="comparison"||screen.kind==="pair")&&<TheoryScreen screen={screen} tagCode={lesson.tagCode} inlineEnglish={lesson.tagCode==="word_form"?(part>=3?"extended":part>=1):lesson.tagCode==="tenses"&&(screen.id.startsWith("present_simple-")||screen.id==="tutor-0"||screen.id.startsWith("tutor-present-simple-"))?"present-simple":lesson.tagCode==="tenses"?"tense":"grammar"} recallMode={recallMode} legacyStep={new URLSearchParams(search).get("step")}/>}
    {screen.kind==="tutor"&&<TutorQuestion question={screen.question} inlineEnglish={lesson.tagCode==="word_form"?(part>=3?"extended":part>=1):lesson.tagCode==="tenses"&&(screen.id.startsWith("present_simple-")||screen.id==="tutor-0"||screen.id.startsWith("tutor-present-simple-"))?"present-simple":lesson.tagCode==="tenses"?"tense":false} response={response} onChange={v=>setResponses(s=>({...s,[screen.id]:v}))}/>}
    {screen.kind==="lab"&&<LessonPracticeLab tagCode={lesson.tagCode} tenses={lesson.tensesDetail?.tenses} guided/>}
    {screen.kind==="overview"&&<GrammarConceptPreview tagCode={lesson.tagCode} recallMode={recallMode}/>}
    {screen.kind==="exercise"&&<GuidedExercise exercise={screen.exercise} index={screen.index} attempt={solved[screen.exercise.id]} onSolved={attempt=>recordExerciseResult(screen.exercise.id,attempt)} onReset={()=>clearExerciseResult(screen.exercise.id)}/>}
    {screen.kind==="finish"&&<div className="space-y-3"><p className="text-base">Bạn đã làm {done}/{mod.exercises.length} câu, trong đó {correct} câu đúng.</p>{current.completed&&draft?<p role="status">Đã làm đủ · Chờ xác nhận lưu học phần</p>:current.completed?<p data-module-complete role="status" className="text-sm font-semibold text-[#047857]">✓ Đã học xong học phần{correct<done?" · Cần củng cố câu sai":""}</p>:firstMissing?<><p className="text-sm text-text-secondary">Còn {current.total-current.attempted} câu chưa làm. Chưa đánh dấu hoàn thành.</p><button type="button" className={secondary} onClick={()=>onNavigate(part,"exercise-"+firstMissing.id)}>Làm câu còn thiếu</button></>:<><p className="text-sm text-text-secondary">Nếu đã học nội dung lý thuyết và xem lại lời giải, hãy xác nhận hoàn thành học phần.</p><button type="button" className={primary} onClick={()=>confirmModule(moduleKey(mod))}>Đánh dấu đã học xong</button></>}{current.completed&&correct<done&&<button type="button" className={secondary} onClick={()=>onNavigate(part,"exercise-"+mod.exercises.find(e=>solved[e.id]?.isCorrect===false)!.id)}>Xem lại câu sai</button>}<p className="text-xs text-text-secondary">Đã học xong không đồng nghĩa với thành thạo. {draft ? "Tiến độ đang giữ tạm trong tab." : "Tiến độ lưu trên thiết bị này."}</p>{part===modules.length-1&&<><p className="text-sm font-semibold" data-topic-completion>{study.isComplete&&draft?"Chờ xác nhận lưu chủ điểm":study.isComplete?"✓ Đã học xong chủ điểm":study.completed+"/"+study.totalParts+" học phần hoàn thành"}</p>{!study.isComplete&&study.firstIncomplete!==part&&<button type="button" className={secondary} onClick={()=>onNavigate(study.firstIncomplete)}>Đến học phần chưa hoàn thành</button>}<Link className={secondary} href={"/practice/new?topic="+lesson.tagCode+"&count=5"}>Luyện thêm 5 câu Part 5</Link>{roadmapContext?.nextStep&&<Link className={secondary} href={"/learn/"+roadmapContext.nextStep.tagCode}>Chủ điểm tiếp theo</Link>}</>}</div>}
   </div></div>
  </div>
  <footer className="shrink-0 border-t border-border-default bg-bg-page pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
   <div className="flex items-center justify-between gap-3">
    <button type="button" className={secondary} disabled={part===0&&index===0} onClick={()=>move(-1)}><ArrowLeft size={16} aria-hidden="true"/> Quay lại</button>
    <p className="hidden text-xs text-text-secondary sm:block">{unanswered?"Chưa trả lời · có thể quay lại":optional?"Bổ trợ tùy chọn":""}</p>
    {isLast&&part===modules.length-1?<Link href="/learn" className={primary}>Về lộ trình <ArrowRight size={16} aria-hidden="true"/></Link>:<button type="button" className={unanswered?secondary:primary} onClick={()=>move(1)}>{unanswered?"Bỏ qua":isLast?"Học phần tiếp": "Tiếp tục"}<ArrowRight size={16} aria-hidden="true"/></button>}
   </div>
  </footer>
 </article>;
}

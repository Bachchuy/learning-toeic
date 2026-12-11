"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, FileText, RotateCcw, Send, XCircle } from "lucide-react";
import type { ReadingPassage, PassageSubmitResult } from "../types";
import { submitPassageAnswersAction } from "../actions";
import { getPassageTypeLabel, tokenizePart6Content, resolvePart6Blank } from "@/core/passages";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StructuredExplanationBlock } from "@/components/ui/structured-explanation";
import { findUniqueReadingEvidence } from "@/core/reading-evidence";

const LETTERS = ["A", "B", "C", "D"] as const;
const optionsOf = (q: ReadingPassage["questions"][number]) => [q.option_a,q.option_b,q.option_c,q.option_d];

export function ReadingWorkspace({ passage }: { passage: ReadingPassage }) {
  const questions = passage.questions;
  const [answers, setAnswers] = useState<Record<string,number>>({});
  const [active, setActive] = useState(0);
  const [pane, setPane] = useState<"passage"|"questions">("passage");
  const [result, setResult] = useState<PassageSubmitResult|null>(null);
  const [error, setError] = useState<string|null>(null);
  const [pending, startTransition] = useTransition();
  const locked = useRef(false);
  const questionPanel = useRef<HTMLElement>(null);
  const passagePanel = useRef<HTMLElement>(null);
  const evidenceRef = useRef<HTMLElement>(null);
  const question = questions[active];
  const answered = questions.filter(q=>answers[q.id]!==undefined).length;
  const currentResult = result?.results.find(r=>r.question_id===question?.id);
  const tokens = passage.part===6 ? tokenizePart6Content(passage.content) : [];
  const evidence = result&&passage.part===7 ? findUniqueReadingEvidence(passage.content,currentResult?.explanation.key_clue) : null;
  const showEvidence = () => { setPane("passage"); requestAnimationFrame(()=>{evidenceRef.current?.focus({preventScroll:true});evidenceRef.current?.scrollIntoView({block:"center",behavior:"instant"});}); };
  const incorrectIndices = result ? questions.flatMap((q,i)=>result.results.some(r=>r.question_id===q.id&&!r.is_correct)?[i]:[]) : [];
  const focusPane = (target:HTMLElement|null) => {
    target?.focus({preventScroll:true});
    if(window.matchMedia("(max-width: 1023px)").matches)target?.scrollIntoView({block:"start",behavior:"instant"});
  };
  const openPassage = () => {setPane("passage");requestAnimationFrame(()=>focusPane(passagePanel.current));};
  const selectQuestion = (index:number) => {
    if(index<0||index>=questions.length)return;
    setActive(index);
    setPane("questions");
    requestAnimationFrame(()=>focusPane(questionPanel.current));
  };
  const submit = () => {
    if(locked.current || result || !questions.length || answered !== questions.length)return;
    locked.current=true;
    setError(null);
    startTransition(async()=>{
      try {
        const response=await submitPassageAnswersAction(passage.id,questions.map(q=>({questionId:q.id,selectedIndex:answers[q.id]})));
        if(!response.success){setError(response.message||"Chưa thể chấm bài. Vui lòng thử lại.");return;}
        setResult(response);
        const firstWrong=questions.findIndex(q=>response.results.some(r=>r.question_id===q.id&&!r.is_correct));
        selectQuestion(firstWrong>=0?firstWrong:0);
      } catch {
        setError("Lỗi kết nối khi nộp bài. Lựa chọn của bạn vẫn được giữ nguyên.");
      } finally {locked.current=false;}
    });
  };
  const reset=()=>{
    if(locked.current)return;
    setAnswers({});setResult(null);setError(null);setActive(0);setPane("passage");
  };
  return (
    <article className="mx-auto max-w-6xl space-y-3 pb-8 pt-2">
      <header className="space-y-2 border-b border-border-default pb-3">
        <Link href="/practice/new" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#475569] hover:underline"><ArrowLeft className="size-4" aria-hidden="true"/> Quay lại luyện tập</Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#2563EB]">TOEIC · Part {passage.part}</p>
            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">{passage.title}</h1>
            <p className="mt-1 text-sm text-[#475569]">{getPassageTypeLabel(passage.passage_type)}</p>
          </div>
          <span className="font-mono text-sm font-semibold tabular-nums text-[#475569]">Đã trả lời {answered}/{questions.length}</span>
        </div>
        <div role="progressbar" aria-label="Tiến độ trả lời" aria-valuemin={0} aria-valuemax={100} aria-valuenow={questions.length?Math.round(answered/questions.length*100):0} className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
          <div className="h-full bg-[#2563EB]" style={{width:`${questions.length?answered/questions.length*100:0}%`}}/>
        </div>
      </header>
      {error&&<p role="alert" className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-3 text-sm text-[#BE123C]">{error}</p>}
      {result&&<section aria-label="Kết quả bài đọc" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4">
        <div><p className="font-mono text-xs font-semibold uppercase text-[#475569]">Kết quả bài đọc</p><p className="mt-1 text-2xl font-bold text-[#0F172A]">{result.score}/{result.total} câu đúng</p><p className="text-sm text-[#475569]">Xem dẫn chứng và giải thích theo từng câu.</p></div>
        <div className="flex flex-wrap gap-2">
          {incorrectIndices.length>0&&<Button variant="secondary" onClick={()=>selectQuestion(incorrectIndices.find(i=>i>active)??incorrectIndices[0])}>Câu sai tiếp theo</Button>}
          <Button variant="secondary" onClick={reset}><RotateCcw className="size-4" aria-hidden="true"/> Làm lại</Button>
        </div>
      </section>}
      <div role="group" aria-label="Chọn vùng đọc" className="sticky top-14 z-20 grid grid-cols-2 gap-1 rounded-lg border border-border-default bg-white p-1 lg:hidden">
        {([{id:"passage",title:"Văn bản",Icon:BookOpen},{id:"questions",title:`Câu hỏi (${answered}/${questions.length})`,Icon:FileText}] as const).map(({id,title,Icon})=><button key={id} type="button" aria-pressed={pane===id} onClick={()=>id==="passage"?openPassage():selectQuestion(active)} className={`flex min-h-11 items-center justify-center gap-2 rounded-md text-sm font-semibold ${pane===id?"bg-[#EFF6FF] text-[#1D4ED8]":"text-[#475569]"}`}><Icon className="size-4" aria-hidden="true"/>{title}</button>)}
      </div>
      <div className="grid min-w-0 grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section ref={passagePanel} aria-label="Văn bản bài đọc" tabIndex={0} className={`scroll-mt-32 min-w-0 rounded-xl border border-[#E2E8F0] bg-white p-4 focus-visible:outline-2 focus-visible:outline-[#2563EB] sm:p-6 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-5rem)] lg:overflow-y-auto ${pane==="passage"?"block":"hidden lg:block"}`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#475569]">Văn bản gốc</h2>
            {passage.part===6&&<p className="text-xs text-[#475569]">Chọn chỗ trống để tới câu hỏi.</p>}
          </div>
          {Object.entries(passage.context_info??{}).some(([,v])=>typeof v==="string"&&v.trim())&&<dl className="mb-5 space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm">{Object.entries(passage.context_info).filter(([,v])=>typeof v==="string"&&v.trim()).map(([k,v])=><div key={k} className="grid grid-cols-[70px_minmax(0,1fr)] gap-2"><dt className="break-words font-mono text-xs font-semibold uppercase text-[#475569]">{k}</dt><dd className="break-words text-[#0F172A]">{v}</dd></div>)}</dl>}
          <div className="mx-auto max-w-[68ch] whitespace-pre-wrap break-words text-[16px] leading-[1.85] sm:text-[17px] text-[#0F172A]" lang="en">
            {passage.part===7?(evidence?<>{passage.content.slice(0,evidence.start)}<mark ref={evidenceRef} tabIndex={-1} aria-label="Dẫn chứng khớp nguyên văn" className="rounded bg-[#FFF1DB] text-text-primary underline decoration-[#B45309] decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#2563EB]">{passage.content.slice(evidence.start,evidence.end)}</mark>{passage.content.slice(evidence.end)}</>:passage.content):tokens.map((token,i)=>{
              if(token.type==="text")return <span key={i}>{token.value}</span>;
              const index=resolvePart6Blank(token.blankIndex,questions.map(q=>q.order_in_passage));
              if(index===null)return <span key={i}>{token.rawText}</span>;
              const target=questions[index];
              const selected=answers[target.id];
              const graded=result?.results.find(r=>r.question_id===target.id);
              const text=graded?optionsOf(target)[graded.correct_index]:selected!==undefined?optionsOf(target)[selected]:"________";
              return <button key={i} type="button" onClick={()=>selectQuestion(index)} aria-label={`Chỗ trống ${token.blankIndex}, câu ${index+1}${graded?graded.is_correct?", đúng":", sai":selected!==undefined?", đã chọn":", chưa làm"}${text==="________"?"":`: [${token.blankIndex}] ${text}${graded?(graded.is_correct?" ✓":" ×"):""}`}`} className={`mx-0.5 inline min-h-11 max-w-full break-words rounded border px-2 py-1 text-left text-sm font-semibold ${graded?graded.is_correct?"border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]":"border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]":index===active?"border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]":"border-[#8190A6] bg-[#F8FAFC] text-[#0F172A]"}`}>[{token.blankIndex}] {text}{graded?(graded.is_correct?" ✓":" ×"):""}</button>;
            })}
          </div>
          <Button variant="secondary" className="mt-4 w-full lg:hidden" onClick={()=>selectQuestion(active)}>Mở câu hỏi <ArrowRight className="size-4" aria-hidden="true"/></Button>
        </section>
        <section ref={questionPanel} tabIndex={-1} aria-label="Câu hỏi bài đọc" className={`scroll-mt-32 min-w-0 space-y-3 focus-visible:outline-2 focus-visible:outline-primary ${pane==="questions"?"block":"hidden lg:block"}`}>
          {!question?<Card><h2 className="font-semibold">Bài đọc chưa có câu hỏi khả dụng</h2><Link href="/practice/new" className="mt-3 inline-flex min-h-11 items-center text-sm text-[#2563EB] underline">Chọn bài khác</Link></Card>:<>
            <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm font-semibold text-text-primary">{result?"Xem lại câu hỏi":"Chọn câu hỏi"}</span><Button variant="secondary" className="lg:hidden" onClick={openPassage}><BookOpen className="size-4" aria-hidden="true"/> Xem văn bản</Button></div>
            <nav aria-label="Chọn câu hỏi" className="flex flex-wrap gap-2">
              {questions.map((q,i)=>{
                const graded=result?.results.find(r=>r.question_id===q.id);
                const status=graded?(graded.is_correct?"đúng":"sai"):answers[q.id]!==undefined?"đã trả lời":"chưa trả lời";
                return <button key={q.id} type="button" aria-current={active===i?"step":undefined} aria-label={`Câu ${i+1}, ${status}`} onClick={()=>selectQuestion(i)} className={`min-h-11 min-w-11 rounded-lg border px-2 font-mono text-sm font-semibold ${active===i?"border-[#2563EB] ring-1 ring-[#2563EB]": "border-[#8190A6]"} ${graded?graded.is_correct?"bg-[#ECFDF5] text-[#047857]":"bg-[#FFF1F2] text-[#BE123C]":answers[q.id]!==undefined?"bg-[#EFF6FF] text-[#1D4ED8]":"bg-white text-[#475569]"}`}>{i+1}{graded?graded.is_correct?" ✓":" ×":answers[q.id]!==undefined?" •":""}</button>;
              })}
            </nav>
            <Card className="min-w-0 space-y-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-mono text-xs font-bold uppercase text-[#2563EB]">Câu {active+1}/{questions.length}</h2>
                {currentResult&&<span className={`flex items-center gap-1 text-sm font-semibold ${currentResult.is_correct?"text-[#047857]":"text-[#BE123C]"}`}>{currentResult.is_correct?<CheckCircle2 className="size-4" aria-hidden="true"/>:<XCircle className="size-4" aria-hidden="true"/>}{currentResult.is_correct?"Đúng":"Sai"}</span>}
              </div>
              <p className="break-words text-base font-semibold leading-relaxed text-[#0F172A]" lang="en">{question.stem}</p>
              <div role="group" aria-label="Chọn đáp án" className="space-y-2">
                {optionsOf(question).map((option,i)=>{
                  const selected=answers[question.id]===i;
                  const correct=currentResult?.correct_index===i;
                  const wrong=!!currentResult&&selected&&!correct;
                  return <button key={i} type="button" disabled={pending||!!result} aria-pressed={selected} onClick={()=>{if(!locked.current&&!result)setAnswers(prev=>({...prev,[question.id]:i}));}} className={`flex w-full min-h-[52px] items-start gap-3 rounded-lg border p-3 text-left text-[15px] leading-snug ${correct?"border-[#047857] bg-[#ECFDF5] text-[#047857]":wrong?"border-[#BE123C] bg-[#FFF1F2] text-[#BE123C]":selected?"border-[#2563EB] bg-[#EFF6FF] text-[#0F172A]":"border-[#8190A6] bg-white text-[#0F172A]"}`}>
                    <span className="flex size-7 shrink-0 items-center justify-center rounded bg-[#F1F5F9] font-mono text-xs font-bold text-[#475569]">{LETTERS[i]}</span><span className="min-w-0 flex-1 break-words" lang="en">{option}</span>{correct?<span className="text-xs font-semibold">✓ Đúng</span>:wrong?<span className="text-xs font-semibold">× Đã chọn</span>:selected?<CheckCircle2 className="size-5 shrink-0 text-[#2563EB]" aria-hidden="true"/>:null}
                  </button>;
                })}
              </div>
              {currentResult&&evidence&&<div className="rounded-xl border border-border-default bg-[#FFF1DB] p-3 space-y-2"><p className="text-xs font-bold text-[#B45309]">DẪN CHỨNG KHỚP NGUYÊN VĂN</p><blockquote lang="en" className="break-words text-base font-semibold leading-relaxed text-text-primary">{passage.content.slice(evidence.start,evidence.end)}</blockquote><Button variant="secondary" onClick={showEvidence}>Xem dẫn chứng trong bài</Button></div>}
              {currentResult&&<StructuredExplanationBlock data={{questionTypeVi:currentResult.explanation.question_type_vi,ruleVi:currentResult.explanation.rule_vi,evidence:currentResult.explanation.key_clue,whyCorrectVi:currentResult.explanation.analysis,optionsAnalysis:currentResult.explanation.options_analysis,tipVi:currentResult.explanation.tip_vi,translationVi:currentResult.explanation.translation,vocabHints:currentResult.explanation.vocab_hints}} options={optionsOf(question)} correctIndex={currentResult.correct_index} userSelectedIndex={currentResult.user_selected} evidenceLabel={passage.part===6?"Dấu hiệu nhận biết:":"Dẫn chứng bài đọc:"}/>}
            </Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button variant="secondary" disabled={active===0} onClick={()=>selectQuestion(active-1)}><ArrowLeft className="size-4" aria-hidden="true"/> Câu trước</Button>
              <Button variant={!result&&answered!==questions.length&&answers[question.id]!==undefined&&active<questions.length-1?"primary":"secondary"} disabled={active===questions.length-1} onClick={()=>selectQuestion(active+1)}>Câu tiếp theo <ArrowRight className="size-4" aria-hidden="true"/></Button>
            </div>
            {result?<Link href="/practice/new" className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Luyện bài đọc khác</Link>:<Button variant="primary" size="cta" disabled={pending||answered!==questions.length} onClick={submit} className="w-full"><Send className="size-4" aria-hidden="true"/>{pending?"Đang chấm bài…":answered===questions.length?"Nộp bài & Chấm điểm":`Còn ${questions.length-answered} câu chưa trả lời`}</Button>}
          </>}
        </section>
      </div>
    </article>
  );
}

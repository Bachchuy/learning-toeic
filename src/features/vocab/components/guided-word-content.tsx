"use client";
import { BookOpen, CheckCircle2, Lightbulb, XCircle } from "lucide-react";
import { AudioSpeakerButton } from "@/components/ui/audio-speaker-button";
import { guidedExampleParts } from "@/core/guided-example";
import type { GuidedWord } from "@/core/guided-vocab";
import { VocabIllustration, resolveVocabScene } from "./vocab-visual";

function Example({word}:{word:GuidedWord}){
  if(!word.example?.trim())return null;
  return <section aria-label="Ví dụ trong ngữ cảnh" className="space-y-2 rounded-xl bg-bg-muted p-4">
    <h3 className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wide text-text-secondary"><BookOpen size={16} aria-hidden="true"/> Trong ngữ cảnh</h3>
    <p lang="en" className="break-words text-lg font-medium leading-relaxed">{guidedExampleParts(word.example,word.word).map((p,i)=>p.highlight?<mark key={i} className="rounded bg-[var(--color-primary-subtle)] px-0.5 font-bold text-[var(--color-primary-hover)] underline decoration-2 underline-offset-4">{p.text}</mark>:<span key={i}>{p.text}</span>)}</p>
    {word.translation?.trim()&&<p lang="vi" className="border-t border-border-default pt-2 text-sm leading-relaxed text-text-secondary">{word.translation}</p>}
  </section>;
}
function Connections({word}:{word:GuidedWord}){
  const collocations=[...new Set((word.metadata?.collocations||[]).filter(c=>typeof c==="string"&&c.trim()))];
  const family=(word.metadata?.word_family||[]).filter(m=>m&&typeof m.word==="string"&&m.word.trim()&&typeof m.pos==="string"&&typeof m.meaning_vi==="string");
  return <>
    {collocations.length>0&&<section aria-label="Cụm từ thường gặp" className="space-y-2"><h3 className="text-sm font-bold">Cụm từ thường gặp</h3><ul className="flex flex-wrap gap-2">{collocations.map(c=><li key={c} lang="en" className="max-w-full break-words rounded-lg border border-border-default bg-bg-page px-3 py-2 text-sm font-semibold">{guidedExampleParts(c,word.word).map((p,i)=>p.highlight?<strong key={i} className="text-primary">{p.text}</strong>:<span key={i}>{p.text}</span>)}</li>)}</ul></section>}
    {family.length>0&&<details className="rounded-xl border border-border-default p-3"><summary className="min-h-11 cursor-pointer py-2 text-sm font-bold">Họ từ · {family.length} mục</summary><dl className="divide-y divide-border-default">{family.map((m,i)=><div key={i} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><dt className="min-w-0"><span lang="en" className="break-words font-semibold text-primary">{m.word}</span> <span className="text-xs text-text-secondary">({m.pos})</span></dt><dd className="break-words text-sm text-text-secondary">{m.meaning_vi}</dd></div>)}</dl></details>}
  </>;
}
export function GuidedWordContent({word,headingRef}:{word:GuidedWord;headingRef:React.Ref<HTMLHeadingElement>}){
  const art=resolveVocabScene(word.word,word.meaning);
  return <div className="space-y-5">
    <div className={art?"grid items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]":"space-y-3"}>
      <div className="min-w-0 space-y-3">
        <h2 ref={headingRef} tabIndex={-1} lang="en" className="break-words text-3xl font-extrabold tracking-tight sm:text-4xl">{word.word}</h2>
        <div className="flex flex-wrap items-center gap-2">{word.pos&&<span className="rounded-md bg-bg-muted px-2 py-1 text-xs font-semibold">{word.pos}</span>}{word.phonetic&&<span className="font-ipa break-all text-text-secondary">{word.phonetic}</span>}<AudioSpeakerButton word={word.word} audioUrl={word.audioUrl} phonetic={word.phonetic} className="min-h-11 min-w-11" size="lg"/></div>
        <p className="text-xs text-text-secondary">{word.phonetic?"Phiên âm tham khảo · ":""}Âm thanh có thể là giọng tổng hợp.</p>
        <div className="border-l-4 border-primary pl-3"><p className="text-xs font-bold uppercase tracking-wide text-text-secondary">Nghĩa tiếng Việt</p><p lang="vi" className="mt-1 break-words text-xl font-bold text-text-primary">{word.meaning}</p></div>
        {word.metadata?.detailed_explanation&&<p className="text-sm leading-relaxed">{word.metadata.detailed_explanation}</p>}
      </div>
      {art&&<VocabIllustration word={word.word} meaning={word.meaning}/>}
    </div>
    <Example word={word}/>
    <Connections word={word}/>
    {word.metadata?.usage_note&&<aside aria-label="Lưu ý cách dùng" className="flex gap-2 rounded-lg bg-[var(--color-primary-subtle)] p-3 text-sm leading-relaxed"><Lightbulb size={18} className="shrink-0 text-primary" aria-hidden="true"/><div><h3 className="font-bold">Lưu ý cách dùng</h3><p>{word.metadata.usage_note}</p></div></aside>}
  </div>;
}
export function GuidedRecallFeedback({word,answer,correct,restored=false}:{word:GuidedWord;answer:string;correct:boolean;restored?:boolean}){
  return <div className="space-y-3">
    <div role="status" className={`space-y-3 rounded-xl border p-4 ${correct?"border-[var(--status-success-text)] bg-[var(--status-success-bg)]":"border-[var(--status-warning-text)] bg-[var(--status-warning-bg)]"}`}>
      <p className="flex items-center gap-2 font-bold">{correct?<CheckCircle2 size={20} aria-hidden="true"/>:<XCircle size={20} aria-hidden="true"/>}{correct?"Gõ đúng từ mục tiêu":"Chưa khớp từ mục tiêu"}</p>
      {!correct&&<p className="break-words text-sm">Bạn trả lời: {restored?"Không lưu nội dung đã gõ":answer.trim()?<span lang="en" className="font-semibold">{answer}</span>:"Chưa nhớ / bỏ qua"}</p>}
      <div className="flex flex-wrap items-center gap-2"><span className="text-sm">Từ mục tiêu:</span><strong lang="en" className="break-all text-xl">{word.word}</strong><AudioSpeakerButton word={word.word} audioUrl={word.audioUrl} phonetic={word.phonetic} className="min-h-11 min-w-11"/></div>
      {!correct&&<p className="text-xs text-text-secondary">Từ đồng nghĩa có thể hợp lệ; hệ thống chỉ so khớp từ mục tiêu của bài học.</p>}
    </div>
    {!correct&&<><Example word={word}/>{word.metadata?.usage_note&&<p className="rounded-lg bg-bg-muted p-3 text-sm"><strong>Lưu ý: </strong>{word.metadata.usage_note}</p>}</>}
  </div>;
}

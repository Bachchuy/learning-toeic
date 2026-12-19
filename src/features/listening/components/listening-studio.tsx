"use client";
import { useState } from "react";
import { StudyIllustration,type StudyScene } from "@/components/ui/study-illustration";
import { ArrowLeft, ArrowRight, BookOpen, Headphones, Keyboard, Mic, CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ListeningAudioPlayer } from "@/features/exam/components/listening-audio-player";
import { LISTENING_LESSONS, type PracticeListeningLesson } from "@/data/listening-practice";
import { compareDictation, tokenizeDictation, type DictationResult } from "@/core/listening-practice";

type Mode="intensive"|"dictation"|"shadowing"|"quiz";
const SCENES:Record<string,StudyScene>={"p2-delivery":"delivery","p2-invoice":"invoice","p3-meeting":"meeting","p3-stock":"stock","p4-maintenance":"maintenance","p4-workshop":"workshop"};
const MODES=[{id:"intensive",label:"Nghe kỹ",Icon:Headphones},{id:"dictation",label:"Chép chính tả",Icon:Keyboard},{id:"shadowing",label:"Nói nhại",Icon:Mic},{id:"quiz",label:"Nghe hiểu",Icon:BookOpen}] as const;
const labels={intensive:"Nghe trước, mở lời thoại để kiểm tra.",dictation:"Nghe một câu rồi gõ lại những gì bạn nghe được.",shadowing:"Nghe mẫu, đọc nhại thành tiếng và tự đối chiếu.",quiz:"Nghe toàn đoạn, chọn phương án rồi xem giải thích."};

export function ListeningStudio(){
  const [part,setPart]=useState<2|3|4>(2);
  const [lessonId,setLessonId]=useState(LISTENING_LESSONS[0].id);
  const [mode,setMode]=useState<Mode>("intensive");
  const lessons=LISTENING_LESSONS.filter(l=>l.part===part);
  const lesson=lessons.find(l=>l.id===lessonId)??lessons[0];
  return <article className="mx-auto max-w-3xl min-w-0 space-y-4">
    <header className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">Luyện nghe tiếng Anh</h1>
      <p className="text-sm leading-relaxed text-[#475569]">Bài mẫu công sở tự soạn · TTS · Tự luyện không tính điểm TOEIC.</p>
    </header>
    <div className="space-y-3">
      <details className="rounded-lg border border-border-default bg-white px-3">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-primary">Đổi bài mẫu · Part {part}</summary>
        <div className="grid min-w-0 gap-3 pb-3 sm:grid-cols-2">
        <div className="min-w-0 space-y-1">
        <label htmlFor="listening-part" className="block text-xs font-semibold text-[#475569]">Dạng bài</label>
        <select id="listening-part" value={part} onChange={e=>{const p=Number(e.target.value) as 2|3|4;setPart(p);setLessonId(LISTENING_LESSONS.find(l=>l.part===p)!.id);}} className="w-full min-h-11 rounded-lg border border-[#8190A6] bg-white px-3 text-base">
          <option value={2}>Part 2 · Hỏi đáp</option><option value={3}>Part 3 · Hội thoại</option><option value={4}>Part 4 · Bài nói</option>
        </select>
        </div><div className="min-w-0 space-y-1">
        <label htmlFor="listening-lesson" className="block text-xs font-semibold text-[#475569]">Bài mẫu ({lessons.length})</label>
        <select id="listening-lesson" value={lesson.id} onChange={e=>setLessonId(e.target.value)} className="w-full min-w-0 min-h-11 rounded-lg border border-[#8190A6] bg-white px-3 text-base">
          {lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}
        </select>
        </div></div>
      </details>
      <div className="min-w-0 space-y-3">
        <p className="text-xs text-text-secondary">Đổi bài hoặc chế độ sẽ bắt đầu lại phiên hiện tại.</p>
        <div role="group" aria-label="Chế độ luyện nghe" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODES.map(({id,label,Icon})=><button key={id} type="button" aria-pressed={mode===id} onClick={()=>setMode(id)} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg border p-2 text-xs font-semibold ${mode===id?"border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]":"border-[#8190A6] bg-white text-[#475569]"}`}><Icon className="size-4 shrink-0" aria-hidden="true"/>{label}</button>)}
        </div>
        <LessonSession key={lesson.id+mode} lesson={lesson} mode={mode}/>
        <details className="rounded-lg border border-border-default bg-white px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-text-secondary">Thông tin về bài mẫu và âm thanh</summary><p className="pb-3 text-sm leading-relaxed text-text-secondary">Part 1 chưa có ảnh được duyệt. Bài mẫu không lấy từ đề thi đang sử dụng. Không ghi vào lịch sử thi, ARM, FSRS hoặc lưu bài gõ trên máy chủ. Đổi bài/chế độ sẽ bắt đầu lại. Âm thanh ưu tiên giọng tiếng Anh của trình duyệt và tự chuyển sang <code>/api/audio/tts</code> (chỉ gửi câu bài mẫu) khi không có giọng tiếng Anh cục bộ hoặc lỗi phát; đây không phải bản ghi giọng người thật.</p></details>
      </div>
    </div>
  </article>;
}
function LessonSession({lesson,mode}:{lesson:PracticeListeningLesson;mode:Mode}){
  const [line,setLine]=useState(0);
  const [all,setAll]=useState(mode==="intensive"||mode==="quiz");
  const [revealed,setRevealed]=useState(mode==="shadowing");
  const [answer,setAnswer]=useState("");
  const [result,setResult]=useState<DictationResult|null>(null);
  const [choices,setChoices]=useState<Record<number,number>>({});
  const [graded,setGraded]=useState(false);
  const [practiced,setPracticed]=useState<number[]>([]);
  const current=lesson.lines[line];
  const segments=all?lesson.lines:[current];
  // Part 2 scaffold: hear each response as well as the prompt; written options remain available.
  const audioSegments=mode==="quiz"&&lesson.part===2?[...segments,...lesson.questions[0].options.map(text=>({text}))]:segments;
  const next=(idx:number)=>{setLine(idx);setAnswer("");setResult(null);setRevealed(mode==="shadowing");};
  const canCheck=tokenizeDictation(answer).length>0&&tokenizeDictation(answer).length<=250;
  return <Card className="min-w-0 space-y-4 p-3 sm:p-5">
    <div className="space-y-2">
      <p className="font-mono text-xs font-semibold uppercase tracking-wide text-[#2563EB]">Part {lesson.part} · Tự luyện</p>
      <h2 className="break-words text-xl font-bold text-[#0F172A]">{lesson.title}</h2>
      <p className="text-sm text-[#475569]">{labels[mode]}</p>
    </div>
    {mode==="intensive"&&<div role="group" aria-label="Phạm vi audio" className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={()=>{setAll(true);setRevealed(false);}} aria-pressed={all} className={all?"border-primary bg-primary-subtle text-primary":""}>Toàn đoạn</Button>
      <Button variant="secondary" onClick={()=>{setAll(false);setRevealed(false);}} aria-pressed={!all} className={!all?"border-primary bg-primary-subtle text-primary":""}>Từng câu</Button>
    </div>}
    {!all&&lesson.lines.length>1&&<div className="flex flex-wrap items-center justify-between gap-2">
      <Button variant="secondary" disabled={line===0} onClick={()=>next(line-1)} aria-label="Câu nghe trước"><ArrowLeft className="size-4" aria-hidden="true"/></Button>
      <span className="font-mono text-sm">Câu {line+1}/{lesson.lines.length}</span>
      <Button variant="secondary" disabled={line===lesson.lines.length-1} onClick={()=>next(line+1)} aria-label="Câu nghe tiếp theo"><ArrowRight className="size-4" aria-hidden="true"/></Button>
    </div>}
    <ListeningAudioPlayer key={all?"all":line} title={all?"Nghe toàn đoạn":`Nghe câu ${line+1}`} segments={audioSegments}/>
    {mode==="dictation"&&<section aria-label="Chép chính tả" className="space-y-3">
      <label htmlFor="dictation-answer" className="block text-sm font-semibold">Nội dung bạn nghe được</label>
      <textarea id="dictation-answer" lang="en" maxLength={1000} rows={4} value={answer} disabled={!!result} onChange={e=>setAnswer(e.target.value)} placeholder="Type what you hear..." className="w-full rounded-lg border border-[#8190A6] bg-white p-3 text-base leading-relaxed"/>
      {!result?<Button variant="primary" size="cta" disabled={!canCheck} onClick={()=>{setResult(compareDictation(current.text,answer));setRevealed(true);}}>Đối chiếu bài gõ</Button>:<>
        <div role="status" className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#FAFAF7] p-4">
          <p className="font-semibold">{result.exact?"Khớp toàn bộ từ.":"Đối chiếu theo từng từ"}</p>
          <p className="text-sm text-[#475569]">Khớp {result.matches}/{result.referenceWords} · Thay {result.substitutions} · Thiếu {result.deletions} · Thừa {result.insertions}</p>
          <p className="text-sm font-mono">WER: {result.wordErrorRate===null?"—":Math.round(result.wordErrorRate*100)+"%"}</p>
          <div className="flex flex-wrap gap-1.5" lang="en">{result.edits.map((edit,i)=><span key={i} className={`break-all rounded border px-2 py-1 text-sm ${edit.kind==="match"?"border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]":"border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"}`}>{edit.kind==="match"?edit.expected:edit.kind==="missing"?`− ${edit.expected} (thiếu)`:edit.kind==="extra"?`+ ${edit.actual} (thừa)`:`${edit.actual} → ${edit.expected}`}</span>)}</div>
          <p className="text-xs text-[#475569]">Không phân biệt hoa thường/dấu câu. WER có thể vượt 100% nếu thêm nhiều từ, không phải điểm nghe TOEIC.</p>
        </div>
        <Button variant="secondary" onClick={()=>{setResult(null);setAnswer("");setRevealed(false);}}>Thử lại câu này</Button>
      </>}
    </section>}
    {mode==="quiz"&&<section aria-label="Câu hỏi nghe hiểu" className="space-y-4">
      {lesson.part===2&&<p className="text-xs text-[#475569]">Luyện phản hồi có hỗ trợ chữ, không mô phỏng điều kiện thi Part 2.</p>}
      {lesson.questions.map((q,i)=><div key={i} className="space-y-2">
        <p className="text-sm font-semibold" lang="en">{i+1}. {q.stem}</p>
        <div role="group" aria-label={`Đáp án câu ${i+1}`} className="space-y-2">
          {q.options.map((o,j)=><button key={j} type="button" disabled={graded} aria-pressed={choices[i]===j} onClick={()=>setChoices(prev=>({...prev,[i]:j}))} className={`w-full min-h-11 rounded-lg border p-3 text-left text-sm ${graded&&j===q.correct?"border-[#047857] bg-[#ECFDF5]":graded&&choices[i]===j?"border-[#BE123C] bg-[#FFF1F2]":choices[i]===j?"border-[#2563EB] bg-[#EFF6FF]":"border-[#8190A6] bg-white"}`}><span lang="en">{String.fromCharCode(65+j)}. {o}</span>{graded&&j===q.correct?" · ✓ Đúng":graded&&choices[i]===j?" · × Đã chọn":""}</button>)}
        </div>
        {graded&&<p className="text-sm leading-relaxed text-[#475569]">{q.explanation}</p>}
      </div>)}
      {graded?<><p role="status" className="font-semibold">{lesson.questions.filter((q,i)=>choices[i]===q.correct).length}/{lesson.questions.length} câu đúng trong bài mẫu.</p><Button variant="secondary" onClick={()=>{setChoices({});setGraded(false);setRevealed(false);}}>Làm lại bài mẫu</Button></>:<Button variant="primary" size="cta" disabled={lesson.questions.some((_,i)=>choices[i]===undefined)} onClick={()=>{setGraded(true);setRevealed(true);}}>Kiểm tra đáp án</Button>}
    </section>}
    <section aria-label="Lời thoại" className="space-y-3 border-t border-[#E2E8F0] pt-3">
      {mode==="dictation"&&!result||mode==="quiz"&&!graded?<p className="text-sm text-text-secondary">Lời thoại sẽ mở sau khi bạn kiểm tra đáp án. Nếu cần xem trước, hãy chọn chế độ Nghe kỹ.</p>:<Button variant="secondary" aria-expanded={revealed} onClick={()=>setRevealed(v=>!v)}>{revealed?"Ẩn lời thoại":"Mở lời thoại & bản dịch"}</Button>}
      {revealed&&<div className="space-y-3">{segments.map((s,i)=><div key={i} className={`rounded-lg border border-border-default p-3 ${s.speaker==="W"?"studio-grammar bg-bg-page":s.speaker==="M"?"studio-vocabulary bg-bg-page":"studio-listening bg-bg-page"}`}><div className="mb-2 flex items-center gap-2"><span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white font-bold studio-accent">{s.speaker??"•"}</span><span className="text-xs font-semibold studio-accent">{s.speaker?"Người nói "+s.speaker:"Lượt nói "+(all?i+1:line+1)}</span></div><p lang="en" className="break-words text-base font-semibold leading-relaxed">{s.speaker?`${s.speaker}: `:""}{s.text}</p><p className="mt-2 text-sm leading-relaxed text-[#475569]">{s.vi}</p></div>)}</div>}
    </section>
    <figure className="studio-listening mx-auto w-full max-w-[200px] space-y-1 rounded-lg bg-[var(--studio-tint)] p-2">
      <StudyIllustration scene={revealed&&all?(SCENES[lesson.id]??"listen"):lesson.part===3?"dialogue":"listen"} label={revealed&&all?"Minh họa bối cảnh: "+lesson.title:lesson.part===3?"Hai người hội thoại":"Người nói"}/>
      <figcaption className="text-center text-xs font-medium studio-accent">{revealed&&all?"Bối cảnh bài nghe":"Nghe trước · đối chiếu sau"}</figcaption>
    </figure>
    {mode==="shadowing"&&<div className="space-y-3">
      <p className="text-sm text-[#475569]">Nghe, đọc theo nhịp, rồi tự nhận xét trọng âm và ngắt nghỉ. Không thu âm hoặc tự động chấm phát âm.</p>
      <Button variant="primary" size="cta" disabled={practiced.includes(line)} onClick={()=>setPracticed(prev=>[...prev,line])}><CheckCircle2 className="size-4" aria-hidden="true"/>{practiced.includes(line)?"Đã tự luyện câu này":"Đánh dấu đã tự luyện"}</Button>
      <p role="status" className="text-xs text-[#475569]">{practiced.length}/{lesson.lines.length} câu đã tự đánh dấu trong phiên.</p>
    </div>}

  </Card>;
}

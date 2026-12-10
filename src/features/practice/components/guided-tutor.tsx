"use client";
import {useId,useState} from "react";
import Link from "next/link";
import {BookOpen,Lightbulb} from "lucide-react";
import {getTutorPrompts,resolveTutorTopic,summarizeTutorErrors} from "@/core/guided-tutor";
import type {QuestionExplanation,SessionReviewItem} from "../types";

export function TutorHints({topicName}:{topicName:string}){
  return <details className="rounded-lg border border-[#E2E8F0] bg-white px-4">
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[#2563EB]">Gợi ý cách suy luận</summary>
    <div className="space-y-2 pb-4 text-sm leading-relaxed text-[#475569]">
      <ol className="list-decimal space-y-2 pl-5">{getTutorPrompts(topicName).map(prompt=><li key={prompt}>{prompt}</li>)}</ol>
      <p className="text-xs">Gợi ý chung theo chủ điểm, không đọc đáp án và không chọn thay bạn.</p>
    </div>
  </details>;
}
export function TutorReflection({topicName,explanation}:{topicName:string;explanation:QuestionExplanation}){
  const [reflection,setReflection]=useState("");
  const [compare,setCompare]=useState(false);
  const id=useId();
  const tag=resolveTutorTopic(topicName);
  const rule=explanation.rule_vi?.trim();
  const reason=explanation.why_correct_vi?.trim();
  return <details className="rounded-lg border border-[#E2E8F0] bg-white px-4">
    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-[#2563EB]">Tự giải thích cùng gia sư</summary>
    <div className="space-y-3 pb-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]"><Lightbulb className="size-4 shrink-0 text-[#2563EB]" aria-hidden="true"/> Hãy thử nói lại bằng lời của mình</p>
      <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#475569]">{getTutorPrompts(topicName).map(prompt=><li key={prompt}>{prompt}</li>)}</ol>
      <label htmlFor={id} className="block text-sm font-semibold">Lập luận của bạn (tùy chọn)</label>
      <textarea id={id} maxLength={500} rows={3} value={reflection} onChange={e=>setReflection(e.target.value)} className="w-full rounded-lg border border-[#8190A6] bg-white p-3 text-base" placeholder="Vì sao phương án đúng phù hợp với câu?"/>
      <button type="button" aria-expanded={compare} onClick={()=>setCompare(v=>!v)} className="min-h-11 w-full rounded-lg border border-[#8190A6] px-3 text-sm font-semibold text-[#2563EB]">{compare?"Ẩn phần đối chiếu":"Đối chiếu với lời giải đã lưu"}</button>
      {compare&&<div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-sm leading-relaxed" aria-live="polite">
        <p className="text-xs font-semibold text-[#475569]">Nguồn: lời giải đi kèm câu hỏi sau khi chấm</p>
        {rule&&<p><strong>Quy tắc: </strong>{rule}</p>}
        {reason&&<p><strong>Lý do: </strong>{reason}</p>}
        {!rule&&!reason&&<p>Chưa có lời giải đủ chi tiết để đối chiếu.</p>}
        <p className="text-xs text-[#475569]">Tự kiểm tra: lập luận của bạn có nêu đúng dấu hiệu, quy tắc và lý do loại phương án khác không?</p>
      </div>}
      {tag&&<Link href={`/learn/${tag}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#2563EB] underline underline-offset-4"><BookOpen className="size-4" aria-hidden="true"/> Ôn chủ điểm trong giáo trình</Link>}
      <p className="text-xs leading-relaxed text-[#475569]">Gia sư theo quy tắc, không dùng LLM. Không chấm lập luận tự động, không lưu hoặc gửi nội dung bạn gõ.</p>
    </div>
  </details>;
}
export function TutorSessionSummary({attempts}:{attempts:SessionReviewItem[]}){
  const groups=summarizeTutorErrors(attempts);
  if(!groups.length)return null;
  return <section aria-label="Gợi ý ôn tập sau phiên" className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
    <h2 className="text-lg font-bold text-[#0F172A]">Ôn gì sau phiên này?</h2>
    <p className="text-sm text-[#475569]">Các chủ điểm có câu trả lời sai, xếp theo số lỗi trong phiên. Không phải kết luận về nguyên nhân sai hoặc mức thành thạo.</p>
    <div className="space-y-2">{groups.slice(0,3).map(g=><div key={g.tagCode??g.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] p-3">
      <div className="min-w-0"><p className="break-words text-sm font-semibold">{g.name}</p><p className="text-xs text-[#475569]">{g.wrong}/{g.answered} lượt sai trong phiên</p></div>
      {g.tagCode&&<Link href={`/learn/${g.tagCode}`} className="inline-flex min-h-11 items-center rounded-lg border border-[#8190A6] px-3 text-sm font-semibold text-[#2563EB]">Ôn lý thuyết</Link>}
    </div>)}</div>
    <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#2563EB] underline underline-offset-4">Xem đề xuất cá nhân hóa theo ARM và FSRS hôm nay</Link>
    <p className="text-xs text-[#475569]">Dashboard kết hợp lịch sử luyện, lộ trình, kho câu khả dụng và lịch ôn. Tại đây chỉ phân tích phiên vừa làm.</p>
  </section>;
}

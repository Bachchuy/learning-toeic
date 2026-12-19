import Link from "next/link";
import {requireUser} from "@/shared/auth";
import {CONTRAST_GROUPS} from "@/data/confusable-words";
import {contrastPrompts} from "@/core/confusable-words";
import {ConfusablePractice} from "@/features/vocab/components/confusable-practice";
export const dynamic="force-dynamic";
export const metadata={title:"Phân biệt từ dễ nhầm"};
export default async function ConfusablesPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requireUser({redirectTo:"/vocab/confusables"});
 const q=await searchParams;
 const group=CONTRAST_GROUPS.find(g=>g.id===q.group);
 if(group){
  const {questions:unusedQuestions,...lesson}=group;
  // Explicit projection: no answer or rationale in the question props.
  return <ConfusablePractice key={group.id} lesson={lesson} prompts={contrastPrompts({...lesson,questions:unusedQuestions})}/>;
 }
 return <section className="mx-auto max-w-2xl space-y-5 p-4"><Link href="/vocab" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Sổ từ vựng</Link><header><p className="text-xs font-bold uppercase tracking-wide text-primary">Confusable Words · Luyện tự do</p><h1 className="text-3xl font-bold tracking-tight">Phân biệt từ dễ nhầm</h1><p className="mt-2 text-sm text-text-secondary">Học điểm khác biệt, rồi chọn từ phù hợp trong tình huống mới.</p></header><p className="rounded-lg bg-bg-muted p-3 text-sm">Bộ bài thử nghiệm, ví dụ tự biên soạn có tham chiếu Cambridge; chưa phải đề thi ETS hoặc học liệu đã được chuyên gia duyệt.</p><div className="divide-y divide-border-default rounded-xl border border-border-default bg-white">{CONTRAST_GROUPS.map(g=><Link key={g.id} href={"/vocab/confusables?"+new URLSearchParams({group:g.id})} className="block min-h-16 p-4 hover:bg-bg-muted"><p lang="en" className="text-lg font-bold text-primary">{g.title}</p><p className="text-sm text-text-secondary">{g.focus} · {g.questions.length} câu</p></Link>)}</div></section>;
}

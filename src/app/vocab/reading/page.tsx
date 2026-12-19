import Link from "next/link";
import {requireUser} from "@/shared/auth";
import {CONTEXT_PASSAGES} from "@/data/contextual-reading";
import {readingProjection} from "@/core/contextual-reading";
import {ContextualReadingPractice} from "@/features/vocab/components/contextual-reading-practice";
export const dynamic="force-dynamic";
export const metadata={title:"Luyện từ qua văn bản"};
export default async function VocabularyReadingPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requireUser({redirectTo:"/vocab/reading"});
 const q=await searchParams;
 const p=CONTEXT_PASSAGES.find(p=>p.id===q.passage);
 if(p)return <ContextualReadingPractice key={p.id} {...readingProjection(p)} words={p.words}/>;
 return <section className="mx-auto max-w-2xl space-y-5 p-4"><Link href="/vocab" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Sổ từ vựng</Link><header><p className="text-xs font-bold uppercase tracking-wide text-primary">Contextual Reading · Luyện tự do</p><h1 className="text-3xl font-bold tracking-tight">Luyện từ qua văn bản</h1><p className="mt-2 text-sm text-text-secondary">Đọc tình huống công việc, hiểu nghĩa trong ngữ cảnh rồi đối chiếu bằng chứng.</p></header><p className="rounded-lg bg-bg-muted p-3 text-sm">Văn bản hư cấu tự biên soạn, không phải đề ETS chính thức. Học liệu thử nghiệm chưa được chuyên gia duyệt.</p><div className="divide-y divide-border-default rounded-xl border border-border-default bg-white">{CONTEXT_PASSAGES.map(p=><Link key={p.id} href={"/vocab/reading?"+new URLSearchParams({passage:p.id})} className="block min-h-16 p-4 hover:bg-bg-muted"><p className="text-xs font-semibold text-text-secondary">{p.kind} · {p.questions.length} câu</p><p lang="en" className="text-lg font-bold text-primary">{p.title}</p></Link>)}</div></section>;
}

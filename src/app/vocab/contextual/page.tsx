import Link from "next/link";
import {cookies} from "next/headers";
import {requireUser} from "@/shared/auth";
import {CURATED_DECKS} from "@/data/curated-decks";
import {includesItVocab,IT_REVIEW_COOKIE} from "@/core/review-scope";
import {eligibleCloze,clozeBatch} from "@/core/contextual-cloze";
import {guidedSize} from "@/core/guided-vocab";
import {ContextualPractice} from "@/features/vocab/components/contextual-practice";
import {buttonVariants} from "@/components/ui/button";

export const dynamic="force-dynamic";
export const metadata={title:"Luyện từ trong ngữ cảnh"};
export default async function ContextualPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requireUser({redirectTo:"/vocab/contextual"});
 const q=await searchParams;
 const includeIT=includesItVocab((await cookies()).get(IT_REVIEW_COOKIE)?.value);
 const decks=CURATED_DECKS.filter(d=>includeIT||d.id!=="it-vocab");
 const deck=decks.find(d=>d.id===q.source)||decks[0];
 const all=eligibleCloze(deck.items);
 const topics=[...new Set(all.map(x=>x.topic).filter(Boolean))].sort();
 const topic=typeof q.topic==="string"&&topics.includes(q.topic)?q.topic:"";
 const size=guidedSize(q.size);
 const batch=clozeBatch(topic?eligibleCloze(deck.items,topic):all,String(size),q.page);
 const href=(page:number)=>"/vocab/contextual?"+new URLSearchParams({source:deck.id,topic,size:String(size),page:String(page),start:"1"});
 if(q.start==="1")return <ContextualPractice key={href(batch.page)} prompts={batch.prompts} deckId={deck.id} sourceName={deck.title} topic={topic} page={batch.page} pages={batch.pages} nextHref={batch.page<batch.pages?href(batch.page+1):undefined}/>;
 return <section className="mx-auto max-w-xl space-y-5 p-4"><Link href="/vocab" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Sổ từ vựng</Link><header><p className="text-xs font-bold uppercase tracking-wide text-primary">Luyện tập tự do</p><h1 className="text-2xl font-bold">Luyện từ trong ngữ cảnh</h1><p className="mt-2 text-sm text-text-secondary">Điền từ mục tiêu vào câu ví dụ gốc. Không ghi lịch FSRS.</p></header><form method="get" className="space-y-4 rounded-xl border border-border-default bg-white p-4"><label className="block space-y-1 text-sm font-semibold">Bộ từ<select name="source" defaultValue={deck.id} className="min-h-11 w-full rounded-lg border border-border-default bg-bg-page px-3">{decks.map(d=><option key={d.id} value={d.id}>{d.title}</option>)}</select></label><button type="submit" className={buttonVariants({variant:"secondary",className:"w-full"})}>Cập nhật bộ từ và chủ đề</button></form><form method="get" className="space-y-4 rounded-xl border border-border-default bg-white p-4"><input type="hidden" name="source" value={deck.id}/><input type="hidden" name="start" value="1"/><p className="text-sm font-semibold">{deck.title} · {all.length} từ có câu phù hợp sơ bộ</p><label className="block space-y-1 text-sm font-semibold">Chủ đề<select name="topic" defaultValue={topic} className="min-h-11 w-full rounded-lg border border-border-default bg-bg-page px-3"><option value="">Tất cả chủ đề</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label><label className="block space-y-1 text-sm font-semibold">Số câu<select name="size" defaultValue={size} className="min-h-11 w-full rounded-lg border border-border-default bg-bg-page px-3">{[5,10,20].map(n=><option key={n}>{n}</option>)}</select></label><button type="submit" disabled={!all.length} className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Bắt đầu luyện</button><p className="text-xs text-text-secondary">Câu từ thư viện hiện có, chưa được kiểm định độc lập từng câu. Không phải đề thi ETS chính thức.</p></form></section>;
}

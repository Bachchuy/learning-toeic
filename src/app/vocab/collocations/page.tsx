import Link from "next/link";
import {requireUser} from "@/shared/auth";
import {getCuratedDeckById} from "@/data/curated-decks";
import {collocationCards,collocationBatch,collocationGroups} from "@/core/collocation-lab";
import {guidedSize} from "@/core/guided-vocab";
import {CollocationPractice} from "@/features/vocab/components/collocation-practice";
import {buttonVariants} from "@/components/ui/button";
export const dynamic="force-dynamic";
export const metadata={title:"Luyện cụm từ thường gặp"};
export default async function CollocationsPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 await requireUser({redirectTo:"/vocab/collocations"});
 const q=await searchParams;
 const rows=getCuratedDeckById("essential-600")?.items||[];
 const all=collocationCards(rows);
 const topics=[...new Set(all.map(c=>c.topic).filter(Boolean))].sort();
 const topic=typeof q.topic==="string"&&topics.includes(q.topic)?q.topic:"";
 const size=guidedSize(q.size);
 const batch=collocationBatch(topic?collocationCards(rows,topic):all,String(size),q.page);
 const href=(page:number)=>"/vocab/collocations?"+new URLSearchParams({topic,size:String(size),page:String(page),start:"1"});
 if(q.start==="1")return <CollocationPractice key={href(batch.page)} cards={batch.cards} topic={topic} page={batch.page} pages={batch.pages} nextHref={batch.page<batch.pages?href(batch.page+1):undefined}/>;
 return <section className="mx-auto max-w-xl space-y-5 p-4"><Link href="/vocab" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Sổ từ vựng</Link><header><p className="text-xs font-bold uppercase tracking-wide text-primary">Collocation Lab · Luyện tự do</p><h1 className="text-2xl font-bold">Luyện cụm từ thường gặp</h1><p className="mt-2 text-sm text-text-secondary">Học cách kết hợp từ, sau đó tự khôi phục phần còn thiếu.</p></header><form method="get" className="space-y-4 rounded-xl border border-border-default bg-white p-4"><input type="hidden" name="start" value="1"/><p className="text-sm font-semibold">600 từ thiết yếu · {all.length} cụm · {collocationGroups(all).length} mẫu luyện</p><label className="block space-y-1 text-sm font-semibold">Chủ đề<select name="topic" defaultValue={topic} className="min-h-11 w-full rounded-lg border border-border-default bg-bg-page px-3"><option value="">Tất cả chủ đề</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label><label className="block space-y-1 text-sm font-semibold">Số mẫu luyện<select name="size" defaultValue={size} className="min-h-11 w-full rounded-lg border border-border-default bg-bg-page px-3">{[5,10,20].map(n=><option key={n}>{n}</option>)}</select></label><ButtonShim disabled={!all.length}/><p className="text-xs text-text-secondary">Cụm từ lấy từ thư viện hiện có, chưa kiểm định ngôn ngữ độc lập. Không ghi FSRS.</p></form></section>;
}
function ButtonShim({disabled}:{disabled:boolean}){return <button type="submit" disabled={disabled} className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Bắt đầu học cụm từ</button>;}

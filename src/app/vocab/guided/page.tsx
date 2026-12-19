import Link from "next/link";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { requireUser } from "@/shared/auth";
import { getVocabListAction, getNotebooksAction } from "@/features/vocab/actions";
import { IT_REVIEW_COOKIE, IT_NOTEBOOK_NAME, includesItVocab } from "@/core/review-scope";
import { CURATED_DECKS } from "@/data/curated-decks";
import { learningMetadata } from "@/core/vocab-content-quality";
import { guidedSize, savedNewWords, guidedBatch, type GuidedWord } from "@/core/guided-vocab";
import { GuidedVocabulary, GuidedSetup } from "@/features/vocab/components/guided-vocabulary";

export const dynamic="force-dynamic";
export const metadata={title:"Học từ mới có hướng dẫn",description:"Học nghĩa, ngữ cảnh rồi tự nhớ lại từ vựng."};
export default async function GuidedPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  const {user}=await requireUser({redirectTo:"/vocab/guided"});
  const q=await searchParams;
  const includeIT=includesItVocab((await cookies()).get(IT_REVIEW_COOKIE)?.value);
  const [result,notebooks]=await Promise.all([getVocabListAction(),getNotebooksAction()]);
  if(result.error)return <section className="mx-auto max-w-xl space-y-4 p-4"><h1 className="text-2xl font-bold">Học từ mới</h1><p role="alert">Chưa tải được sổ từ. Dữ liệu của bạn vẫn an toàn.</p><Link className="text-primary underline" href="/vocab/guided">Thử lại</Link></section>;
  const excluded=includeIT?undefined:notebooks.find(n=>n.name===IT_NOTEBOOK_NAME)?.id;
  const saved=savedNewWords(result.entries,excluded);
  const decks=CURATED_DECKS.filter(d=>includeIT || d.id!=="it-vocab");
  const sources=[{id:"saved",name:"Từ chưa ôn trong sổ",topics:[...new Set(saved.map(w=>w.topic))].map(name=>({name,count:saved.filter(w=>w.topic===name).length}))},
    ...decks.map(d=>({id:d.id,name:d.title,topics:[...new Set(d.items.map(w=>w.topic))].map(name=>({name,count:d.items.filter(w=>w.topic===name).length}))}))];
  const source=typeof q.source==="string" && sources.some(s=>s.id===q.source)?q.source:(saved.length?"saved":decks[0]?.id||"saved");
  const topic=typeof q.topic==="string" && sources.find(s=>s.id===source)?.topics.some(t=>t.name===q.topic)?q.topic:"";
  const limit=guidedSize(q.size);
  if(q.start==="1"){
    const candidates:GuidedWord[]=source==="saved"?saved:(decks.find(d=>d.id===source)?.items||[]).map((w,i)=>({
      id:source+":"+i,word:w.word,meaning:w.meaning,pos:w.part_of_speech,phonetic:w.phonetic,audioUrl:w.audio_url,topic:w.topic,example:w.example,translation:w.example_translation,
      metadata:learningMetadata({word_family:w.word_families,collocations:w.collocations,synonyms:w.synonyms,usage_note:w.usage_note,detailed_explanation:w.explanation})
    }));
    const batch=guidedBatch(candidates,topic,limit,q.page);
    const nextHref=batch.page<batch.pages?"/vocab/guided?"+new URLSearchParams({start:"1",source,topic,size:String(limit),page:String(batch.page+1)}):undefined;
    const href="/vocab/guided?"+new URLSearchParams({start:"1",source,topic,size:String(limit),page:String(batch.page)});
    const fingerprint=createHash("sha256").update(JSON.stringify(batch.words)).digest("hex");
    return <GuidedVocabulary key={user.id+":"+href+":"+fingerprint} words={batch.words} sourceName={sources.find(s=>s.id===source)?.name||"Thư viện"} preview={source!=="saved"} batchInfo={{page:batch.page,pages:batch.pages,total:batch.total,offset:batch.offset}} nextHref={nextHref} persistence={{userId:user.id,href,fingerprint}}/>;
  }
  return <GuidedSetup key={user.id} sources={sources} initialSource={source} initialTopic={topic} initialSize={limit} userId={user.id}/>;
}

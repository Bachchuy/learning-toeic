import type { VocabMetadata } from "../types";
import { StudyIllustration, type StudyScene } from "@/components/ui/study-illustration";

/** Exact sense mappings checked against the existing Essential 600 corpus.
 * Do not infer illustrations from spelling alone (train can be a verb).
 */
const senses: Record<string,{meaning:string;scene:StudyScene;label:string}> = {
  train:{meaning:"Tàu hỏa",scene:"train",label:"Tàu hỏa chở khách"},
  hotel:{meaning:"Khách sạn",scene:"hotel",label:"Tòa nhà khách sạn"},
  contract:{meaning:"Hợp đồng",scene:"contract",label:"Văn bản hợp đồng và chữ ký"},
  garment:{meaning:"Quần áo",scene:"garment",label:"Áo sơ mi"},
  stationery:{meaning:"Đồ dùng văn phòng (giấy để viết và bao thư)",scene:"stationery",label:"Giấy, bút và phong bì"},
  beverage:{meaning:"Đồ uống",scene:"beverage",label:"Cốc đồ uống"},
  museum:{meaning:"Viện bảo tàng",scene:"museum",label:"Tòa nhà bảo tàng"},
  hospital:{meaning:"Bệnh viện",scene:"hospital",label:"Tòa nhà bệnh viện"},
};
export function resolveVocabScene(word:string,meaning:string){
  const key=word.trim().toLowerCase();
  const match=Object.hasOwn(senses,key)?senses[key]:undefined;
  return match && match.meaning.toLowerCase()===meaning.trim().toLowerCase()?match:undefined;
}
export function VocabIllustration({word,meaning}:{word:string;meaning:string}){
  const scene=resolveVocabScene(word,meaning);
  if(!scene)return null;
  return <figure className="studio-vocabulary mx-auto max-w-md space-y-2 rounded-2xl border border-border-default bg-[var(--studio-tint)] p-3">
    <StudyIllustration scene={scene.scene} label={scene.label}/>
    <figcaption className="text-center text-xs font-semibold studio-accent">Minh họa nét nghĩa · {scene.meaning}</figcaption>
  </figure>;
}
export function VocabConnections({metadata}:{metadata?:VocabMetadata}){
  const family=Array.isArray(metadata?.word_family)?metadata.word_family.filter(m=>m&&typeof m.word==="string"&&typeof m.pos==="string"&&typeof m.meaning_vi==="string"):[];
  const collocations=Array.isArray(metadata?.collocations)?metadata.collocations.filter(c=>typeof c==="string"):[];
  if(!family.length&&!collocations.length)return null;
  return <details className="rounded-xl border border-border-default bg-bg-page p-3 text-left">
    <summary className="min-h-11 cursor-pointer py-2 font-semibold studio-accent text-sm">Họ từ & cụm từ ({family.length+collocations.length})</summary>
    {family.length>0&&<div className="grid grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Họ từ">{family.map((m,i)=><div key={i} className="min-w-0 rounded-lg border border-border-default bg-white p-3"><span className="text-xs font-semibold text-text-secondary">{m.pos}</span><p lang="en" className="break-words text-base font-bold studio-accent">{m.word}</p><p className="break-words text-sm text-text-primary">{m.meaning_vi}</p></div>)}</div>}
    {collocations.length>0&&<div className="mt-3 flex flex-wrap gap-2" aria-label="Cụm từ">{collocations.map((c,i)=><span key={i} lang="en" className="max-w-full break-words rounded-lg border border-border-default bg-white px-3 py-2 text-sm font-medium text-text-primary">{c}</span>)}</div>}
  </details>;
}

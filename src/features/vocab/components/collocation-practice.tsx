"use client";
import Link from "next/link";
import {useEffect,useMemo,useRef,useState} from "react";
import {Button,buttonVariants} from "@/components/ui/button";
import {collocationGroups,matchCollocationGroup,type CollocationCard} from "@/core/collocation-lab";
import {guidedExampleParts} from "@/core/guided-example";

type Props={cards:CollocationCard[];topic:string;page:number;pages:number;nextHref?:string};
type Attempt={id:string;answer:string;correct:boolean;matchedPhrase?:string};
function Phrase({card}:{card:CollocationCard}){
 return <p lang="en" className="break-words text-2xl font-bold leading-relaxed">{guidedExampleParts(card.phrase,card.keyword).map((p,i)=>p.highlight?<strong className="text-primary underline decoration-2 underline-offset-4" key={i}>{p.text}</strong>:<span key={i}>{p.text}</span>)}</p>;
}
function Context({card}:{card:CollocationCard}){
 return card.example?<div className="space-y-2 rounded-lg bg-bg-muted p-3"><p className="text-xs font-semibold text-text-secondary">Câu ví dụ gốc có cụm từ</p><p lang="en" className="break-words leading-relaxed">{card.example}</p>{card.translation&&<p lang="vi" className="border-t border-border-default pt-2 text-sm text-text-secondary">{card.translation}</p>}</div>:<p className="text-xs text-text-secondary">Thư viện chưa có câu ví dụ chứa chính xác cụm này.</p>;
}
export function CollocationPractice({cards,topic,page,pages,nextHref}:Props){
 const [phase,setPhase]=useState<"learn"|"recall"|"summary">("learn");
 const [index,setIndex]=useState(0);
 const [answer,setAnswer]=useState("");
 const [attempts,setAttempts]=useState<Attempt[]>([]);
 const heading=useRef<HTMLHeadingElement>(null);
 const groups=useMemo(()=>collocationGroups(cards),[cards]);
 const group=phase==="learn"?groups[index]:groups[groups.length-1-index];
 const card=group?.[0];
 const result=attempts.find(a=>a.id===card?.id);
 const correct=attempts.filter(a=>a.correct).length;
 useEffect(()=>{heading.current?.focus()},[phase,index]);
 function learnNext(){
  if(index+1<groups.length)setIndex(i=>i+1);
  else{setPhase("recall");setIndex(0);}
 }
 function submit(skip=false){
  if(!card||phase!=="recall"||(!skip&&!answer.trim()))return;
  const value=skip?"":answer.trim();
  const match=matchCollocationGroup(group??[],value);
  setAttempts(prev=>prev.some(a=>a.id===card.id)?prev:[...prev,{id:card.id,answer:value,correct:!!match,matchedPhrase:match?.phrase}]);
 }
 function next(){
  if(!result)return;
  setAnswer("");
  if(index+1<groups.length)setIndex(i=>i+1);else setPhase("summary");
 }
 const progress=phase==="learn"?index:groups.length+attempts.length;
 return <section className="mx-auto max-w-2xl space-y-3 p-3 sm:space-y-4 sm:p-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><Link href="/vocab/collocations" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Đổi bài học</Link><span className="text-xs text-text-secondary">Luyện tự do · Không ghi FSRS</span></div>
  <header className="space-y-1"><p className="text-[11px] font-bold uppercase tracking-wide text-primary">Collocation Lab{topic?" · "+topic:""}</p><h1 className="text-xl font-bold sm:text-2xl">Luyện cụm từ thường gặp</h1><p className="text-xs text-text-secondary">Nhóm {page}/{pages}</p></header>
  {!cards.length?<div className="space-y-3 rounded-xl border border-border-default bg-white p-4"><h2 className="text-lg font-bold">Chưa có cụm từ phù hợp</h2><Link href="/vocab/collocations" className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>Chọn lại</Link></div>:<>
  <div role="progressbar" aria-label="Tiến độ học cụm từ" aria-valuemin={0} aria-valuemax={groups.length*2} aria-valuenow={progress} className="h-2 overflow-hidden rounded-full bg-bg-muted"><div className="h-full bg-primary" style={{width:progress/(groups.length*2)*100+"%"}}/></div>
  <div className="grid grid-cols-2 gap-2 text-center text-sm font-semibold"><span aria-current={phase==="learn"?"step":undefined} className={phase==="learn"?"text-primary":"text-text-secondary"}>1. Học cụm từ</span><span aria-current={phase==="recall"?"step":undefined} className={phase==="recall"?"text-primary":"text-text-secondary"}>2. Khôi phục cụm từ</span></div>
  {phase==="summary"?<div className="space-y-4 rounded-xl border border-border-default bg-white p-4 sm:p-6"><h2 ref={heading} tabIndex={-1} className="text-xl font-bold">Hoàn thành bài luyện</h2><p className="text-3xl font-bold text-primary">{correct}/{groups.length}</p><p className="text-sm text-text-secondary">Khớp ít nhất một cụm đã học trong mỗi mẫu, ở lượt đầu. Không phải điểm TOEIC hoặc kết quả ghi nhớ dài hạn.</p><ul className="divide-y divide-border-default">{groups.map(g=><li key={g[0].id} className="space-y-1 py-3"><p lang="en" className="break-words font-semibold">{g.map(c=>c.phrase).join(" · ")}</p><p className="text-sm">{attempts.find(a=>a.id===g[0].id)?.correct?"Khớp: "+attempts.find(a=>a.id===g[0].id)?.matchedPhrase:"Cần luyện thêm"}</p></li>)}</ul><Link href={nextHref||"/vocab/collocations"} className={buttonVariants({variant:"primary",size:"cta",className:"w-full"})}>{nextHref?"Học nhóm tiếp theo":"Chọn nhóm khác"}</Link></div>:<div className="space-y-5 rounded-xl border border-border-default bg-white p-4 sm:p-6">
   <h2 ref={heading} tabIndex={-1} className="text-sm font-semibold text-text-secondary focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">{phase==="learn"?"Học":"Khôi phục"} · Mẫu {index+1}/{groups.length}</h2>
   <div className="space-y-2"><p className="text-xs font-semibold text-text-secondary">Từ chính</p><p lang="en" className="break-words text-lg font-bold">{card.keyword}</p><p className="break-words text-sm text-text-secondary">Nghĩa của từ chính: {card.meaning}</p></div>
   <div className="space-y-2 rounded-xl bg-bg-muted p-4"><p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">{phase==="learn"?"Cụm cần học":"Khôi phục phần còn thiếu"}</p>{phase==="learn"||result?<div className="space-y-2">{group.map(c=><Phrase key={c.id} card={c}/>)}</div>:<p lang="en" className="break-words text-xl font-bold leading-loose">{card.before}<span aria-label="chỗ trống" className="inline-block min-w-16 border-b-2 border-primary text-primary">____</span>{card.after}</p>}</div>
   {phase==="learn"?<>{group.length>1&&<p className="text-sm text-text-secondary">Có {group.length} cách kết hợp đã học cho mẫu này. Khi luyện, chỉ cần nhớ một cách.</p>}{group.map(c=><Context key={c.id} card={c}/>)}<Button variant="primary" size="cta" className="w-full" onClick={learnNext}>{index+1===groups.length?"Bắt đầu khôi phục":"Cụm tiếp theo"}</Button></>:result?<><div role="status" className="space-y-2 rounded-lg border border-border-default p-3"><p className="font-bold">{result.correct?"✓ Khớp cụm đã học":"Chưa khớp cụm đã học"}</p>{!result.correct&&<p className="break-words text-sm">Bạn trả lời: {result.answer||"Bỏ qua"}</p>}<p className="text-xs text-text-secondary">Những cách kết hợp khác có thể đúng. Chấp nhận bất kỳ cụm nào trong mẫu vừa học.</p>{result.matchedPhrase&&<p lang="en" className="font-semibold">{result.matchedPhrase}</p>}</div>{group.map(c=><Context key={c.id} card={c}/>)}<Button variant="primary" size="cta" className="w-full" onClick={next}>{index+1===groups.length?"Xem tổng kết":"Cụm tiếp theo"}</Button></>:<form className="space-y-3" onSubmit={e=>{e.preventDefault();submit();}}><label className="block space-y-1 text-sm font-semibold">Phần còn thiếu<input lang="en" maxLength={100} autoComplete="off" spellCheck={false} value={answer} onChange={e=>setAnswer(e.target.value)} className="min-h-12 w-full rounded-lg border border-border-default bg-bg-page px-3 text-base" placeholder="Nhập phần còn thiếu"/></label><Button variant="primary" size="cta" className="w-full" type="submit" disabled={!answer.trim()}>Kiểm tra</Button><Button variant="ghost" className="w-full" type="button" onClick={()=>submit(true)}>Chưa nhớ · xem cụm từ</Button></form>}
  </div>}
  </>}
 </section>;
}

"use client";
import {useState} from "react";
import {HighlightedExample,RecallableTranslation} from "./lesson-highlights-context";
import {InlineEnglish} from "./inline-english";
import type {SemanticRole} from "@/core/lessonSemanticRoles";

const tabs=["Trạng thái","Đổi nghĩa","Dấu hiệu"] as const;
const groups=[
 {label:"Suy nghĩ, hiểu biết",words:"know · understand · recognize · believe"},
 {label:"Sở thích, ý kiến",words:"like · prefer · agree"},
 {label:"Sở hữu, thành phần",words:"own · possess · belong to · contain"}
];
const signals=[["now","bây giờ"],["right now","ngay lúc này"],["at the moment","lúc này"],["currently","hiện tại"],["at present","hiện nay"],["these days","dạo này"]];
function Example({en,vi,focus,role,why,recallMode}:{en:string;vi:string;focus:string;role:SemanticRole;why:string;recallMode:boolean}){
 const [aux,main]=focus.split(" ");
 const spans=main?[{start:en.indexOf(aux),text:aux,role:"auxiliary" as const},{start:en.indexOf(main),text:main,role}]:[{start:en.indexOf(focus),text:focus,role}];
 return <div className="rounded-lg border border-border-default bg-bg-page p-3 space-y-1">
  <p lang="en" className="text-base font-semibold leading-relaxed"><HighlightedExample text={en} semanticSpans={spans}/></p>
  <RecallableTranslation textVi={vi} recallMode={recallMode}/>
  <p className="text-sm leading-relaxed"><InlineEnglish text={why} enabled="tense"/></p>
 </div>;
}
export function PresentContinuousNotes({recallMode}:{recallMode:boolean}){
 const [tab,setTab]=useState(0);
 const [meaning,setMeaning]=useState(0);
 return <div data-present-continuous-notes className="space-y-3">
  <div role="group" aria-label="Lưu ý hiện tại tiếp diễn" className="grid grid-cols-3 gap-1">
   {tabs.map((label,i)=><button key={label} type="button" aria-pressed={tab===i} onClick={()=>setTab(i)} className={"min-h-11 rounded-lg border px-1 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary "+(tab===i?"border-primary bg-primary-subtle text-primary":"border-border-input bg-white text-text-secondary")}>{label}</button>)}
  </div>
  {tab===0?<div className="space-y-3">
   <p className="text-base leading-relaxed">Động từ chỉ trạng thái nói về điều ta biết, tin, thích hoặc sở hữu. Khi mang nghĩa này, chúng thường dùng thì đơn, kể cả khi trạng thái đúng ngay bây giờ.</p>
   <Example en="I understand your request now." vi="Bây giờ tôi hiểu yêu cầu của bạn." focus="understand" role="verb" why="Hiểu là một trạng thái nhận thức, không phải hành động đang được thực hiện. Không dùng am understanding trong ngữ cảnh này." recallMode={recallMode}/>
   <details className="rounded-lg border border-border-default px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Các nhóm động từ thường gặp</summary><div className="space-y-2 pb-3">{groups.map(g=><div key={g.label}><p className="text-xs font-semibold text-text-secondary">{g.label}</p><p lang="en" className="text-sm font-medium text-primary">{g.words}</p></div>)}</div></details>
  </div>:tab===1?<div className="space-y-3">
   <p className="text-base leading-relaxed">Cùng một động từ nhưng nghĩa khác nhau thì cách dùng thì cũng có thể khác. Hãy so sánh:</p>
   <div role="group" aria-label="Chọn động từ" className="flex gap-1">{["think","have","be"].map((word,i)=><button key={word} type="button" lang="en" aria-pressed={meaning===i} onClick={()=>setMeaning(i)} className={"flex-1 min-h-11 rounded-lg border border-border-input font-semibold focus-visible:outline-2 focus-visible:outline-primary "+(meaning===i?"bg-primary-subtle text-primary underline":"")}>{word}</button>)}</div>
   <div key={meaning} aria-live="polite" className="space-y-2">
   {meaning===0?<>
   <Example en="I think the plan is practical." vi="Tôi cho rằng kế hoạch này khả thi." focus="think" role="verb" why="Nêu ý kiến đang có → hiện tại đơn." recallMode={recallMode}/>
   <Example en="I am thinking about the plan." vi="Tôi đang suy nghĩ về kế hoạch." focus="am thinking" role="ing" why="Quá trình cân nhắc đang diễn ra → hiện tại tiếp diễn." recallMode={recallMode}/>
   </>:meaning===1?<>
    <Example en="We have a meeting room." vi="Chúng tôi có một phòng họp." focus="have" role="verb" why="Nói về thứ mình có." recallMode={recallMode}/>
    <Example en="We are having a meeting." vi="Chúng tôi đang họp." focus="are having" role="ing" why="Nói về hoạt động đang diễn ra." recallMode={recallMode}/>
   </>:<>
    <Example en="The manager is patient." vi="Quản lý là người kiên nhẫn." focus="is" role="linkingVerb" why="Nêu tính cách thường thấy." recallMode={recallMode}/>
    <Example en="The manager is being very patient today." vi="Hôm nay quản lý cư xử rất kiên nhẫn." focus="is being" role="ing" why="Nhận xét cách cư xử trong tình huống này." recallMode={recallMode}/>
   </>}</div>
   <p className="text-sm leading-relaxed border-l-2 border-primary pl-3"><strong>Ghi nhớ:</strong> xét nghĩa của động từ trong câu, không cấm dạng tiếp diễn chỉ vì tên động từ.</p>
  </div>:<div className="space-y-3">
   <p className="text-base leading-relaxed">Những từ dưới đây gợi ý thời gian hiện tại, nhưng không tự quyết định thì. Hãy xác định câu nói về hành động hay trạng thái.</p>
   <div className="grid grid-cols-2 gap-1.5">{signals.map(([en,vi])=><div key={en} className="rounded-md border border-border-default px-2 py-1"><span lang="en" className="font-semibold text-primary text-sm">{en}</span><span className="block text-xs text-text-secondary">{vi}</span></div>)}</div>
   <Example en="I need help now." vi="Bây giờ tôi cần giúp đỡ." focus="need" role="verb" why="Nhu cầu là trạng thái → hiện tại đơn, dù có now." recallMode={recallMode}/>
   <Example en="I am checking the report now." vi="Tôi đang kiểm tra báo cáo." focus="am checking" role="ing" why="Hành động đang diễn ra → hiện tại tiếp diễn." recallMode={recallMode}/>
  </div>}
 </div>;
}

"use client";
import {useState} from "react";
import {ArrowDown,ArrowRight,CheckCircle2} from "lucide-react";

const cases=[
 {group:"simple",label:"Hiện tại đơn",agent:"The clerk",object:"the invoices",subject:"The invoices",active:"checks",be:"are",v3:"checked",by:"the clerk",time:"Mỗi ngày · quy trình thường lệ",note:"are vì invoices là số nhiều; thì hiện tại đơn được giữ nguyên."},
 {group:"simple",label:"Quá khứ đơn",agent:"The manager",object:"the report",subject:"The report",active:"approved",be:"was",v3:"approved",by:"the manager",time:"Hôm qua · việc đã xảy ra",note:"was vì report là số ít và câu ở quá khứ."},
 {group:"simple",label:"Tương lai đơn",agent:"The team",object:"the contract",subject:"The contract",active:"will sign",be:"will be",v3:"signed",by:"the team",time:"Ngày mai · việc trong tương lai",note:"Giữ will, thêm be nguyên mẫu và dùng signed (V3)."},
 {group:"aspect",label:"Hiện tại hoàn thành",agent:"The hotel",object:"the policy",subject:"The policy",active:"has revised",be:"has been",v3:"revised",by:"the hotel",time:"Kết quả đã có ở hiện tại",note:"Giữ dạng hoàn thành has + been; revised là V3 của revise."},
 {group:"aspect",label:"Hiện tại tiếp diễn",agent:"The technicians",object:"the equipment",subject:"The equipment",active:"are repairing",be:"is being",v3:"repaired",by:"the technicians",time:"Đang diễn ra",note:"Đổi are thành is theo equipment; being giữ ý tiếp diễn."},
 {group:"aspect",label:"Quá khứ hoàn thành",agent:"The team",object:"the files",subject:"The files",active:"had archived",be:"had been",v3:"archived",by:"the team",time:"Đã xong trước một mốc quá khứ",note:"Giữ had, thêm been rồi dùng archived (V3)."},
 {group:"aspect",label:"Quá khứ tiếp diễn",agent:"The staff",object:"the hall",subject:"The hall",active:"were preparing",be:"was being",v3:"prepared",by:"the staff",time:"Đang diễn ra tại một mốc quá khứ",note:"was hòa hợp với hall; being thể hiện tiếp diễn."},
 {group:"modal",label:"Must",agent:"All visitors",object:"security passes",subject:"Security passes",active:"must display",be:"must be",v3:"displayed",by:"all visitors",time:"Quy định bắt buộc",note:"Giữ must; sau must dùng be nguyên mẫu và V3."},
 {group:"modal",label:"Can",agent:"The supervisor",object:"the request",subject:"The request",active:"can approve",be:"can be",v3:"approved",by:"the supervisor",time:"Khả năng hoặc quyền hạn",note:"Giữ can, dùng be + approved."},
] as const;
const styles={agent:"bg-[#E0F2FE] text-[#0369A1]",patient:"bg-[#CCFBF1] text-[#0F766E]",verb:"bg-[#FEE2E2] text-[#B91C1C]",aux:"bg-[#E2E8F0] text-[#475569]",v3:"bg-[#FCE7F3] text-[#9D174D]"} as const;
function Chunk({word,role,label}:{word:string;role:keyof typeof styles;label:string}){
 return <span className={"inline-flex max-w-full min-w-0 flex-col rounded-md px-2 py-1.5 "+styles[role]}><span lang="en" className="break-words font-semibold">{word}</span><span className="text-[11px] font-medium leading-tight">{label}</span></span>;
}
const button="min-h-11 rounded-lg border border-border-input px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary";
export function VoiceTransformStudy({group}:{group:"simple"|"aspect"|"modal"}){
 const options=cases.filter(c=>c.group===group);
 const [index,setIndex]=useState(0),[step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[agent,setAgent]=useState(true),[prediction,setPrediction]=useState<string|null>(null);
 const c=options[index];
 const explanations=["Dự đoán cụm từ sẽ trở thành chủ ngữ mới. Hãy tìm đối tượng chịu tác động.","Đưa đối tượng này lên làm chủ ngữ mới. Hành động thực tế không đổi.","Chọn dạng be phù hợp với thì và chủ ngữ mới, rồi dùng V3. "+c.note,"Có thể thêm by + tác nhân nếu cần nói rõ ai thực hiện; nếu không quan trọng thì bỏ."];
 return <section data-voice-transform className="space-y-3 rounded-xl border border-border-default bg-bg-page p-3 sm:p-4">
  <h3 className="text-base font-bold">Xưởng chuyển câu: chủ động → bị động</h3>
  <p className="text-sm leading-relaxed">Cùng một sự việc, đổi điều được đặt làm trọng tâm. Màu xanh ngọc luôn chỉ đối tượng chịu tác động; màu xanh lam luôn chỉ người thực hiện.</p>
  <div role="group" aria-label="Chọn mẫu chuyển câu" className="flex flex-wrap gap-2">{options.map((x,i)=><button type="button" key={x.label} aria-pressed={i===index} className={button+(i===index?" bg-primary-subtle text-primary border-primary":" bg-white")} onClick={()=>{setIndex(i);setStep(0);setChoice(null);setAgent(true);setPrediction(null)}}>{x.label}</button>)}</div>
  <p className="text-xs text-text-secondary">{c.time}</p>
  <div className="rounded-lg border border-border-default bg-white p-3 space-y-2"><p className="text-xs font-semibold">CHỦ ĐỘNG · Ai thực hiện?</p><div className="flex flex-wrap items-center gap-1.5"><Chunk word={c.agent} role="agent" label="Chủ ngữ"/><Chunk word={c.active} role="verb" label="Động từ"/><Chunk word={c.object} role="patient" label="Tân ngữ"/></div></div>
  {step===0&&<div className="space-y-2"><p className="text-sm font-semibold">Cụm nào sẽ đứng đầu câu bị động?</p><div role="group" aria-label="Dự đoán chủ ngữ bị động" className="flex flex-wrap gap-2">{[c.agent,c.object].map(word=><button type="button" key={word} aria-pressed={prediction===word} className={button+(prediction===word?" bg-primary-subtle text-primary":" bg-white")} onClick={()=>setPrediction(word)}>{word}</button>)}</div></div>}
  {step===1&&prediction!==null&&<p data-prediction-feedback className="text-sm">{prediction===c.object?"Dự đoán đúng!":"Đối chiếu lại: "+c.object+" chịu tác động, nên cụm này lên đầu câu."}</p>}
  <div className="flex items-center gap-2 text-sm font-semibold text-text-secondary"><ArrowDown size={18} aria-hidden="true"/> Đổi trọng tâm, giữ thì</div>
  <div className="rounded-lg border border-border-default bg-white p-3 space-y-2"><p className="text-xs font-semibold">BỊ ĐỘNG · Điều gì chịu tác động?</p><div className="flex flex-wrap items-center gap-1.5">
   {step>=1?<Chunk word={c.subject} role="patient" label="Chủ ngữ mới"/>:<span className="text-sm text-text-secondary">? Chủ ngữ mới</span>}
   {step>=2?<><Chunk word={c.be} role="aux" label="Dạng be"/><Chunk word={c.v3} role="v3" label="V3"/></>:<span className="text-sm text-text-secondary">+ ? Động từ</span>}
   {step>=3&&agent&&<Chunk word={"by "+c.by} role="agent" label="Tác nhân (nếu cần)"/>}
  </div></div>
  <div role="status" className="text-sm leading-relaxed border-l-2 border-primary pl-3"><strong>Bước {step+1}/4. </strong>{explanations[step]}</div>
  <div className="flex flex-wrap gap-2">{step<3&&<button type="button" className={button+" bg-white text-primary"} onClick={()=>setStep(s=>s+1)}>Hiện bước tiếp <ArrowRight size={14} className="inline" aria-hidden="true"/></button>}<button type="button" className={button+" bg-white"} onClick={()=>{setStep(0);setChoice(null);setAgent(true)}}>Làm lại</button>{step===3&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={agent} onChange={e=>setAgent(e.target.checked)}/> Hiện tác nhân</label>}</div>
  {step===3&&<div className="space-y-2 border-t border-border-default pt-3"><p className="text-sm font-semibold">Thử tự quyết định: Trong một thông báo chỉ cần nêu tình trạng của {c.object}, không cần nói ai làm, nên ưu tiên cách nào?</p><div role="group" aria-label="Chọn trọng tâm câu" className="flex flex-wrap gap-2">{["Chủ động, nêu người làm","Bị động, có thể bỏ by"].map((x,i)=><button type="button" key={x} aria-pressed={choice===i} className={button+" bg-white"} onClick={()=>setChoice(i)}>{x}</button>)}</div>{choice!==null&&<p role="status" className="text-sm leading-relaxed">{choice===1?<><CheckCircle2 size={16} className="inline text-[#047857]" aria-hidden="true"/> Đúng. Đối tượng chịu tác động là trọng tâm; tác nhân có thể không cần nêu.</>:"Hãy thử lại: câu hỏi muốn nhấn mạnh đối tượng chịu tác động, không phải người làm."}</p>}</div>}
 </section>;
}
export function ParticipleContrastStudy({passive}:{passive:boolean}){
 const [expanded,setExpanded]=useState(true),[choice,setChoice]=useState<number|null>(null);
 const c=passive?{full:"the document that was attached to the email",prefix:"the document",remove:"that was",verb:"attached",tail:"to the email",short:"the document attached to the email",question:"Trong cụm trên, tài liệu tự đính kèm hay được đính kèm?",choices:["Tự thực hiện","Chịu tác động"],correct:1,why:"Document là đối tượng được đính kèm. Attached là quá khứ phân từ, không phải một động từ chia thì độc lập."}:{full:"the employees who are working remotely",prefix:"the employees",remove:"who are",verb:"working",tail:"remotely",short:"the employees working remotely",question:"Trong cụm trên, ai thực hiện hành động work?",choices:["The employees","Một người khác"],correct:0,why:"Employees thực hiện hành động work. Working giữ nghĩa chủ động và bổ nghĩa cho danh từ."};
 return <section data-participle-contrast className="space-y-3 rounded-xl border border-border-default bg-bg-page p-3 sm:p-4">
  <h3 className="font-bold">Từ mệnh đề đầy đủ đến cụm phân từ</h3><p className="text-sm">Đây là cách rút gọn mệnh đề quan hệ, không phải đổi một câu chủ động thành một câu bị động.</p>
  <div className="rounded-lg bg-white border border-border-default p-3 space-y-1"><p className="text-xs font-semibold text-text-secondary">{expanded?"Mệnh đề đầy đủ":"Cụm đã rút gọn"}</p><p lang="en" className="text-base font-semibold leading-relaxed">{c.prefix} {expanded&&<span className="text-text-secondary">{c.remove} </span>}<span className={passive?styles.v3: "bg-[#ECFCCB] text-[#3F6212]"}>{c.verb}</span> {c.tail}</p></div>
  <button type="button" aria-pressed={!expanded} className={button+" bg-white text-primary"} onClick={()=>setExpanded(x=>!x)}>{expanded?"Rút gọn mệnh đề":"Khôi phục mệnh đề đầy đủ"}</button>
  <p className="text-sm font-semibold">{c.question}</p><div role="group" aria-label="Nhận diện phân từ" className="flex flex-wrap gap-2">{c.choices.map((x,i)=><button type="button" key={x} aria-pressed={choice===i} onClick={()=>setChoice(i)} className={button+" bg-white"}>{x}</button>)}</div>
  {choice!==null&&<p role="status" className="text-sm leading-relaxed">{choice===c.correct?c.why:"Xem lại danh từ được bổ nghĩa và ai thực hiện hành động."}</p>}
 </section>;
}

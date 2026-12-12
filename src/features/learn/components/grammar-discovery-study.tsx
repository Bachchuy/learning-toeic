"use client";
import {useState} from "react";
import {WordFactoryLab,ComparisonSimulator} from "./grammar-animation-labs";
import {Conditional} from "./grammar-playground";
import {DiscoveryTransfer} from "./discovery-transfer";

type Scene={label:string;context:string;before:string;focus:string;after:string;question:string;choices:readonly string[];correct:number;why:string;hint:string};
type Activity={title:string;intro:string;scenes:readonly Scene[]};
const scene=(label:string,context:string,before:string,focus:string,after:string,question:string,choices:readonly string[],correct:number,why:string,hint:string):Scene=>({label,context,before,focus,after,question,choices,correct,why,hint});
export const DISCOVERY_ACTIVITIES:Record<string,Activity>={
 subject:{title:"Tìm chủ ngữ thật",intro:"Tạm ẩn cụm bổ nghĩa, rồi chọn động từ theo danh từ trung tâm.",scenes:[
 scene("Một lô hàng","Một lô hàng gồm nhiều linh kiện.","The shipment","of electronic components","___ arrived.","Chọn trợ động từ.",["has","have"],0,"Shipment là số ít. Of electronic components không quyết định sự hòa hợp.","Đếm số lô hàng, không đếm linh kiện."),
 scene("Nhiều kiện hàng","Nhiều kiện hàng chứa cùng một loại linh kiện.","The packages","of equipment","___ arrived.","Chọn trợ động từ.",["has","have"],1,"Packages là số nhiều; equipment nằm trong cụm bổ nghĩa.","Danh từ trung tâm là packages.")]},
 conjunction:{title:"Cùng ý nghĩa, khác phần theo sau",intro:"Nhìn cấu trúc đứng sau chỗ trống trước khi chọn từ nối.",scenes:[
 scene("Mặc dù · mệnh đề","Công việc vẫn hoàn thành dù trời mưa.","___","it rained",", the team finished the work.","Chọn từ mở đầu.",["Although","Despite"],0,"It rained có chủ ngữ và động từ chia thì; although mở đầu mệnh đề.","Tìm chủ ngữ it và động từ rained."),
 scene("Mặc dù · cụm danh từ","Cùng sự việc, diễn đạt bằng cụm danh từ.","___","the rain",", the team finished the work.","Chọn từ mở đầu.",["Although","Despite"],1,"The rain là cụm danh từ; despite nhận cụm danh từ.","Không có động từ chia thì trong the rain."),
 scene("Bởi vì · mệnh đề","Cuộc họp bị hoãn vì người quản lý vắng mặt.","The meeting was postponed ___","the manager was absent",".","Chọn từ nối.",["because of","because"],1,"The manager was absent là mệnh đề; dùng because.","Tìm động từ was."),
 scene("Bởi vì · cụm danh từ","Cùng lý do, dùng một cụm danh từ.","The meeting was postponed ___","the manager's absence",".","Chọn từ nối.",["because of","because"],0,"The manager's absence là cụm danh từ; dùng because of.","Absence là danh từ, không phải động từ.")]},
 time:{title:"Hạn chót hay khoảng duy trì?",intro:"Chọn by khi quan tâm hạn hoàn thành; until khi quan tâm sự kéo dài tới một mốc.",scenes:[
 scene("Nộp báo cáo","Báo cáo phải được nộp muộn nhất lúc 17:00.","Submit the report ___","5 p.m.",".","Chọn giới từ.",["by","until"],0,"By nêu hạn chót, có thể nộp sớm hơn hoặc đúng 17:00.","Nộp báo cáo là hành động cần hoàn thành."),
 scene("Văn phòng mở cửa","Văn phòng duy trì trạng thái mở đến 17:00.","The office remains open ___","5 p.m.",".","Chọn giới từ.",["by","until"],1,"Until nêu mốc kết thúc trạng thái mở.","Remain open diễn tả một trạng thái kéo dài.")]},
 gerund:{title:"Một động từ, hai ý nghĩa",intro:"Đổi tình huống để thấy vì sao to + V và V-ing không thể thay thế tùy ý.",scenes:[
 scene("Nhớ việc cần làm","Bạn chưa gửi hóa đơn; đồng nghiệp nhắc phải gửi.","Remember ___","the invoice",".","Chọn bổ ngữ.",["to send","sending"],0,"Remember to send: nhớ thực hiện việc cần làm.","Hành động gửi chưa diễn ra."),
 scene("Nhớ việc đã làm","Bạn nhớ rõ mình đã gửi hóa đơn hôm qua.","I remember ___","the invoice",".","Chọn bổ ngữ.",["to send","sending"],1,"Remember sending: nhớ lại hành động đã thực hiện.","Hành động gửi nằm trong ký ức."),
 scene("Dừng để làm việc khác","Bạn đang đi bộ và dừng lại để uống nước.","I stopped ___","some water",".","Chọn bổ ngữ.",["to drink","drinking"],0,"Stop to drink: dừng việc đang làm để uống nước.","Uống nước là mục đích của việc dừng."),
 scene("Ngừng một hoạt động","Bạn không còn uống cà phê nữa.","I stopped ___","coffee",".","Chọn bổ ngữ.",["to drink","drinking"],1,"Stop drinking: ngừng hoạt động uống cà phê.","Việc uống là hoạt động bị chấm dứt.")]},
 modal:{title:"Đọc nội quy như người ra quyết định",intro:"Phân biệt bắt buộc, cấm và không bắt buộc bằng hậu quả thực tế.",scenes:[
 scene("Bắt buộc","Không có thẻ thì không được vào tòa nhà.","Visitors ___","show their passes",".","Chọn cụm tình thái.",["must","must not","don't have to"],0,"Must diễn tả yêu cầu bắt buộc.","Mọi khách đều phải xuất trình thẻ."),
 scene("Cấm","Khu vực nguy hiểm, tuyệt đối không được vào.","Visitors ___","enter this area",".","Chọn cụm tình thái.",["must","must not","don't have to"],1,"Must not nghĩa là không được phép.","Không được vào, kể cả khi muốn."),
 scene("Tùy chọn","Buổi đào tạo là tự nguyện.","Employees ___","attend the session",".","Chọn cụm tình thái.",["must","must not","don't have to"],2,"Don't have to nghĩa là không bắt buộc, nhưng vẫn được tham dự.","Không bắt buộc khác với bị cấm.")]},
 collocation:{title:"Chọn từ đi cùng nghĩa cần diễn đạt",intro:"Cùng một danh từ có thể kết hợp với nhiều động từ, tùy tình huống.",scenes:[
 scene("Kịp hạn","Nhóm hoàn thành công việc trước hạn.","The team managed to ___","the deadline",".","Chọn động từ đúng nghĩa.",["miss","meet","extend"],1,"Meet the deadline = hoàn thành đúng hạn.","Không phải lỡ hạn hay gia hạn."),
 scene("Lỡ hạn","Nhóm không nộp báo cáo đúng ngày.","The team may ___","the deadline",".","Chọn động từ đúng nghĩa.",["miss","meet","extend"],0,"Miss the deadline = lỡ hạn.","Việc hoàn thành đúng hạn không còn khả thi."),
 scene("Gia hạn","Quản lý quyết định cho thêm ba ngày.","The manager agreed to ___","the deadline",".","Chọn động từ đúng nghĩa.",["miss","meet","extend"],2,"Extend the deadline = kéo dài hạn chót.","Quản lý thay đổi thời điểm phải nộp.")]},
 parallel:{title:"Cân bằng hai vế",intro:"Xác định các thành phần được nối và giữ chức năng ngữ pháp tương ứng.",scenes:[
 scene("Liệt kê tính từ","Ba đặc điểm của bản báo cáo.","The report is clear, concise, and ___","",".","Chọn thành phần song hành.",["accurately","accurate","accuracy"],1,"Clear, concise và accurate đều là tính từ mô tả report.","Hai từ đầu có chức năng tính từ."),
 scene("Hai hoạt động","Nhân viên thích làm từ xa hơn đi lại xa.","They prefer working remotely to ___","long distances",".","Chọn thành phần song hành.",["commute","commuting","commuted"],1,"Prefer working ... to commuting ... nối hai cụm V-ing; to ở đây là giới từ.","So sánh với working."),
 scene("Hai lựa chọn","Cô ấy muốn gọi điện hơn gửi thư.","She would rather call than ___","an email",".","Chọn thành phần song hành.",["sending","sent","send"],2,"Would rather call than send: hai động từ nguyên mẫu không to.","Đối chiếu với call.")]},
 adjective:{title:"Một hậu tố thay đổi nghĩa",intro:"Đọc tình huống trước khi chọn hard hay hardly.",scenes:[
 scene("Chăm chỉ","Cả nhóm nỗ lực suốt tuần.","The team worked ___","to finish the project",".","Chọn trạng từ.",["hard","hardly"],0,"Work hard = làm việc chăm chỉ. Hard ở đây là trạng từ.","Nhóm thực sự nỗ lực."),
 scene("Hầu như không","Máy chủ quá chậm, gần như không hoạt động.","The server ___","works",".","Chọn trạng từ.",["hard","hardly"],1,"Hardly works = hầu như không hoạt động.","Hardly không có nghĩa là chăm chỉ.")]},
 pronoun:{title:"Thay cả cụm danh từ hay chỉ bổ nghĩa?",intro:"Chọn their khi danh từ còn ở phía sau; theirs khi thay cho cả cụm sở hữu.",scenes:[
 scene("Có danh từ","Bản báo cáo của họ đã hoàn tất.","___","report","is ready.","Chọn từ sở hữu.",["Their","Theirs"],0,"Their đứng trước danh từ report.","Danh từ vẫn được viết ra."),
 scene("Thay cả cụm","Đây là bản báo cáo của họ, không phải của chúng ta.","This report is ___","",".","Chọn từ sở hữu.",["their","theirs"],1,"Theirs thay cho their report; không cần lặp danh từ.","Không có danh từ đứng sau chỗ trống.")]},
};
export function getDiscoveryKey(tag:string,formula:string|undefined):string|undefined{
 if(!formula)return;
 switch(tag){
 case "word_form":return formula==="Verb / Noun / Adjective / Adverb (Word Families)"?"word":undefined;
 case "subject_verb":return formula.startsWith("S (chính) + [giới từ")?"subject":undefined;
 case "conjunctions_prepositions":return formula.startsWith("LIÊN TỪ: Although")?"conjunction":formula.startsWith("BY +")?"time":undefined;
 case "gerund_infinitive":return formula.startsWith("remember to do")?"gerund":undefined;
 case "modals":return formula.startsWith("must not +")?"modal":undefined;
 case "comparisons":return formula.startsWith("as + ADJ")?"comparison":undefined;
 case "conditionals":return formula.startsWith("If + S + V(hiện tại đơn)")?"conditional":undefined;
 case "relative_clauses":return formula.startsWith("N(người) + WHO")?"relative":undefined;
 case "inversion":return formula.startsWith("Seldom / Rarely")?"inversion":undefined;
 case "collocations":return formula.startsWith("meet the deadline")?"collocation":undefined;
 case "parallel_structure":return formula.startsWith("Noun, Noun, and NOUN")?"parallel":undefined;
 case "nouns_pronouns":return formula.startsWith("Tính từ sở hữu + NOUN")?"pronoun":undefined;
 case "adjectives_adverbs":return formula.startsWith("work / study + HARD")?"adjective":undefined;
 }
}
const btn="min-h-11 rounded-lg border border-border-input bg-white px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary";
function DiscoveryScenes({activity,id}:{activity:Activity;id:string}){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[hide,setHide]=useState(false);
 const s=activity.scenes[index];
 const answer=choice===s.correct;
 return <div className="space-y-3">
 <p className="text-sm leading-relaxed">{activity.intro}</p>
 <div role="group" aria-label="Chọn tình huống khám phá" className="flex flex-wrap gap-2">{activity.scenes.map((x,i)=><button key={x.label} type="button" aria-pressed={i===index} className={btn+(i===index?" !border-primary !bg-primary-subtle text-primary":"")} onClick={()=>{setIndex(i);setChoice(null);setHide(false)}}>{x.label}</button>)}</div>
 <div className="space-y-2 rounded-xl border border-border-default bg-white p-3">
 <p className="text-sm text-text-secondary">{s.context}</p>
 <p lang="en" className="break-words text-lg font-semibold leading-relaxed">{s.before.replace("___",answer?s.choices[s.correct]:"___")}{s.focus&&<> <span className={id==="subject"?(hide?"text-text-secondary line-through":"rounded-sm bg-[#E2E8F0] text-[#475569]"):"rounded-sm bg-[#CCFBF1] text-[#0F766E]"}>{id==="subject"&&hide?"[…]":s.focus}</span></>}{/^[.,]/.test(s.after)?s.after:" "+s.after.replace("___",answer?s.choices[s.correct]:"___")}</p>
 {id==="subject"&&<button className={btn} type="button" aria-pressed={hide} onClick={()=>setHide(v=>!v)}>{hide?"Hiện cụm bổ nghĩa":"Tạm ẩn cụm bổ nghĩa"}</button>}
 </div>
 <p className="text-sm font-semibold">{s.question}</p>
 <div role="group" aria-label="Trả lời khám phá" className="flex flex-wrap gap-2">{s.choices.map((c,i)=><button key={c} type="button" aria-pressed={choice===i} className={btn+(choice===i?(answer?" !border-[#047857] !bg-[#ECFDF5] text-[#047857]":" !border-[#B91C1C] !bg-[#FEF2F2] text-[#B91C1C]"):"")} onClick={()=>setChoice(i)}>{c}</button>)}</div>
 {choice!==null&&<p role="status" className="border-l-2 border-primary pl-3 text-sm leading-relaxed"><strong>{answer?"Chính xác! ":"Thử lại. "}</strong>{answer?s.why:s.hint}</p>}
 </div>;
}
function TransformDiscovery({inversion}:{inversion:boolean}){
 const [merged,setMerged]=useState(false),[choice,setChoice]=useState<number|null>(null),[prediction,setPrediction]=useState<number|null>(null);
 return <div className="space-y-3">
 <p className="text-sm">{inversion?"Đưa never lên đầu mệnh đề để nhấn mạnh, rồi đổi vị trí trợ động từ và chủ ngữ.":"Hai câu cùng nói về một kỹ sư. Dùng who thay cho chủ ngữ lặp lại ở câu thứ hai."}</p>
 <div className="space-y-2 rounded-lg border border-border-default bg-white p-3">
 <p lang="en" className="font-semibold">{inversion?"We have never seen such growth.":"The engineer received an award."}</p>
 {!inversion&&<p lang="en" className="font-semibold"><span className="bg-[#CCFBF1] text-[#0F766E]">The engineer</span> designed the system.</p>}
 {merged&&<div className="border-t border-border-default pt-2"><p className="text-xs text-text-secondary">Kết quả</p><p lang="en" className="break-words text-lg font-bold leading-relaxed">{inversion?<><span className="bg-[#DBEAFE] text-[#1D4ED8]">Never</span> <span className="bg-[#E2E8F0] text-[#475569]">have</span> <span className="bg-[#CCFBF1] text-[#0F766E]">we</span> seen such growth.</>:<>The engineer <span className="bg-[#FAE8FF] text-[#7E22CE]">who designed the system</span> received an award.</>}</p></div>}
 </div>
 {!merged&&<div className="space-y-2"><p className="text-sm font-semibold">{inversion?"Dự đoán: Sau Never, thứ tự nào đúng?":"Dự đoán: Cụm nào thay cho The engineer ở câu thứ hai?"}</p><div role="group" aria-label="Dự đoán trước khi xem" className="flex flex-wrap gap-2">{(inversion?["we have","have we"]:["who","whom"]).map((v,i)=><button key={v} type="button" className={btn+(prediction===i?" !border-primary !bg-primary-subtle":"")} aria-pressed={prediction===i} onClick={()=>setPrediction(i)}>{v}</button>)}</div></div>}
 {merged&&prediction!==null&&<p data-prediction-feedback className="text-sm leading-relaxed">{prediction===(inversion?1:0)?"Dự đoán đúng!":inversion?"Đối chiếu lại: trợ động từ have phải đứng trước we.":"Đối chiếu lại: who làm chủ ngữ của designed; whom làm tân ngữ."}</p>}
 <button type="button" aria-pressed={merged} className={btn} onClick={()=>{setMerged(x=>!x);setChoice(null);if(merged)setPrediction(null)}}>{merged?"Trở về câu ban đầu":inversion?"Thực hiện đảo ngữ":"Ghép hai câu"}</button>
 {merged&&<><p className="text-sm font-semibold">{inversion?"Từ nào đứng trước chủ ngữ we?":"Động từ chính của cả câu là gì?"}</p><div role="group" aria-label="Trả lời khám phá" className="flex flex-wrap gap-2">{(inversion?["seen","have"]:["designed","received"]).map((x,i)=><button key={x} type="button" aria-pressed={choice===i} className={btn} onClick={()=>setChoice(i)}>{x}</button>)}</div>{choice!==null&&<p role="status" className="text-sm">{choice===1?(inversion?"Đúng. Have là trợ động từ được đảo lên trước we.":"Đúng. Received là vị ngữ chính; designed nằm trong mệnh đề quan hệ."):"Chưa đúng. Hãy phân biệt động từ chính với thành phần được thay đổi."}</p>}</>}
 </div>;
}
export function GrammarDiscoveryStudy({activityKey}:{activityKey:string}){
 const activity=DISCOVERY_ACTIVITIES[activityKey];
 const title=activity?.title??({word:"Khám phá họ từ",comparison:"Thay đổi mức độ so sánh",conditional:"Khám phá điều kiện và kết quả",relative:"Ghép hai câu thành một",inversion:"Đảo trợ động từ"} as Record<string,string>)[activityKey];
 if(!title)return null;
 return <details data-grammar-discovery={activityKey} className="rounded-xl border border-border-default bg-bg-page px-3"><summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">Thử khám phá · {title}</summary><div className="space-y-3 pb-3 studio-grammar">{activity?<DiscoveryScenes activity={activity} id={activityKey}/>:activityKey==="word"?<WordFactoryLab/>:activityKey==="comparison"?<ComparisonSimulator/>:activityKey==="conditional"?<Conditional/>:<TransformDiscovery inversion={activityKey==="inversion"}/>}<DiscoveryTransfer key={activityKey} activityKey={activityKey}/></div></details>;
}

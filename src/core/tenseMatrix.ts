import type {SemanticRole} from "./lessonSemanticRoles";
export const FORM_KEYS=["affirmative","negative","question"] as const;
export type MatrixForm=typeof FORM_KEYS[number];
export type MatrixToken={text:string;role?:SemanticRole};
const s={text:"S",role:"subject"} as const;
const v=(text:string,role:SemanticRole="verb"):MatrixToken=>({text,role});
const neg={text:"not"} as const;
const q={text:"?"} as const;
const form=(affirmative:MatrixToken[],negative:MatrixToken[],question:MatrixToken[])=>({affirmative,negative,question});
const chain=(first:MatrixToken,...tail:MatrixToken[])=>form([s,first,...tail],[s,first,neg,...tail],[{...first,text:first.text.charAt(0).toUpperCase()+first.text.slice(1)},s,...tail,q]);
const be=(text:string)=>v(text,"auxiliary");
const will=v("will","modal"),ing=v("V-ing","ing"),v3=v("V3/V-ed","participle"),bare=v("V");
export const TENSE_MATRIX={
 present_simple:form([s,v("V(s/es)")],[s,be("do/does"),neg,bare],[be("Do/Does"),s,bare,q]),
 present_continuous:chain(be("am/is/are"),ing),
 present_perfect:chain(be("have/has"),v3),
 present_perfect_continuous:chain(be("have/has"),be("been"),ing),
 past_simple:form([s,v("V2/V-ed")],[s,be("did"),neg,bare],[be("Did"),s,bare,q]),
 past_continuous:chain(be("was/were"),ing),
 past_perfect:chain(be("had"),v3),
 past_perfect_continuous:chain(be("had"),be("been"),ing),
 future_simple:chain(will,bare),
 future_continuous:chain(will,be("be"),ing),
 future_perfect:chain(will,be("have"),v3),
 future_perfect_continuous:chain(will,be("have"),be("been"),ing),
 near_future:chain(be("am/is/are"),v("going to","fixedPhrase"),bare)
} satisfies Record<string,Record<MatrixForm,MatrixToken[]>>;
export type MatrixTense=keyof typeof TENSE_MATRIX;
export function isMatrixTense(id:string):id is MatrixTense{return Object.hasOwn(TENSE_MATRIX,id);}
export function beMatrix(past=false,selected?:string){
 const b=v(selected??(past?"was/were":"am/is/are"),"linkingVerb");
 return chain(b,{text:"…"});
}
export function presentVerbMatrix(index:number){
 return index===0?form([s,bare],[s,be("do"),neg,bare],[be("Do"),s,bare,q]):form([s,v("V(s/es)")],[s,be("does"),neg,bare],[be("Does"),s,bare,q]);
}
export const MATRIX_OVERVIEW=[
 {label:"Đơn",ids:["past_simple","present_simple","future_simple"]},
 {label:"Tiếp diễn",ids:["past_continuous","present_continuous","future_continuous"]},
 {label:"Hoàn thành",ids:["past_perfect","present_perfect","future_perfect"]},
 {label:"HT tiếp diễn",ids:["past_perfect_continuous","present_perfect_continuous","future_perfect_continuous"]}
] as const;
export const MATRIX_PART={past:1,present:0,future:2} as const;
export const GOING_TO_DEMOS={
 affirmative:{en:"The clerk is going to check the invoices tomorrow.",vi:"Nhân viên dự định kiểm tra hóa đơn ngày mai."},
 negative:{en:"The clerk is not going to check the invoices tomorrow.",vi:"Nhân viên không định kiểm tra hóa đơn ngày mai."},
 question:{en:"Is the clerk going to check the invoices tomorrow?",vi:"Nhân viên có định kiểm tra hóa đơn ngày mai không?"}
};
export const PAST_BE_DEMOS={
 affirmative:{en:"The office was quiet yesterday.",vi:"Văn phòng yên tĩnh hôm qua."},
 negative:{en:"The office was not quiet yesterday.",vi:"Văn phòng không yên tĩnh hôm qua."},
 question:{en:"Was the office quiet yesterday?",vi:"Văn phòng có yên tĩnh hôm qua không?"}
};

// Short, original teaching summaries; do not treat time words as answer keys.
export const TENSE_MEANING:Record<MatrixTense,string>={
 present_simple:"Nói về thói quen, sự thật hoặc trạng thái.",
 present_continuous:"Nói về việc đang diễn ra quanh hiện tại hoặc một tình huống tạm thời. Không nhất thiết xảy ra đúng lúc nói.",
 present_perfect:"Nhìn từ hiện tại về việc đã xảy ra trước đó, có liên hệ với hiện tại: kết quả, trải nghiệm hoặc khoảng thời gian chưa kết thúc.",
 present_perfect_continuous:"Nhấn mạnh quá trình bắt đầu trước hiện tại, còn tiếp tục hoặc vừa dừng; kết quả hay dấu vết có thể vẫn còn.",
 past_simple:"Kể một việc hoặc trạng thái ở một mốc đã qua.",
 past_continuous:"Đặt người nghe vào giữa một hoạt động tại một thời điểm trong quá khứ.",
 past_perfect:"Nhìn từ một mốc trong quá khứ về việc xảy ra trước mốc đó.",
 past_perfect_continuous:"Nhấn mạnh quá trình kéo dài đến hoặc vừa dừng trước một mốc quá khứ.",
 future_simple:"Dùng will để dự đoán, hứa, đề nghị hoặc nêu quyết định tại lúc nói.",
 near_future:"Dùng be going to khi đã có dự định hoặc dự đoán dựa trên tình huống hiện tại. Không nhất thiết đã sắp xếp xong.",
 future_continuous:"Hình dung một hoạt động đang diễn ra quanh một mốc tương lai.",
 future_perfect:"Đứng ở một mốc tương lai và nhìn lại việc dự kiến đã hoàn thành vào hoặc trước mốc ấy.",
 future_perfect_continuous:"Nhấn mạnh độ dài của quá trình tính đến một mốc tương lai; không có nghĩa là làm không nghỉ."
};
type Variant={label:string;subject:string;vi:string;first:string;tail:string;tailVi:string;mainRole:SemanticRole};
const variant=(label:string,subject:string,vi:string,first:string,tail:string,tailVi:string,mainRole:SemanticRole):Variant=>({label,subject,vi,first,tail,tailVi,mainRole});
const presentBe=(tail:string,tailVi:string,role:SemanticRole)=>[
 variant("I","I","Tôi","am",tail,tailVi,role),variant("He / she / it","She","Cô ấy","is",tail,tailVi,role),variant("You / we / they","They","Họ","are",tail,tailVi,role)];
const presentHave=(tail:string,tailVi:string,role:SemanticRole)=>[
 variant("I / you / we / they","They","Họ","have",tail,tailVi,role),variant("He / she / it","She","Cô ấy","has",tail,tailVi,role)];
const pastBe=(tail:string,tailVi:string,role:SemanticRole)=>[
 variant("I / he / she / it","She","Cô ấy","was",tail,tailVi,role),variant("You / we / they","They","Họ","were",tail,tailVi,role)];
export const TENSE_VARIANTS:Partial<Record<MatrixTense,Variant[]>>={
 present_continuous:presentBe("checking the invoices now","kiểm tra hóa đơn ngay lúc này","ing"),
 present_perfect:presentHave("checked the invoices","kiểm tra hóa đơn","participle"),
 present_perfect_continuous:presentHave("been checking invoices for an hour","kiểm tra hóa đơn được một giờ","ing"),
 past_continuous:pastBe("checking the invoices at 9 yesterday","kiểm tra hóa đơn lúc 9 giờ hôm qua","ing"),
 near_future:presentBe("going to check the invoices tomorrow","kiểm tra hóa đơn ngày mai","verb")
};
export const PAST_BE_VARIANTS=pastBe("ready yesterday","sẵn sàng hôm qua","linkingVerb");
// Only fixed authored subject/verb chains are assembled, not arbitrary conjugation.
export function getVariantRows(id:MatrixTense,variant:Variant,pastLink=false){
 if(pastLink)return beMatrix(true,variant.first);
 return chain(be(variant.first),...TENSE_MATRIX[id].affirmative.slice(2));
}
export function getVariantExample(id:MatrixTense,item:Variant,f:MatrixForm,pastLink=false){
 const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
 const subj=f==="question"&&item.subject!=="I"?item.subject.toLowerCase():item.subject;
 const en=f==="question"?cap(item.first)+" "+subj+" "+item.tail+"?":subj+" "+item.first+(f==="negative"?" not":"")+" "+item.tail+".";
 const prefix=pastLink?"":id==="near_future"?"dự định ":id==="present_perfect"?"đã ":id==="present_perfect_continuous"?"đã ":id==="past_continuous"?"đang ":"đang ";
 const negative=pastLink?"không ":id==="present_perfect"||id==="present_perfect_continuous"?"chưa ":"không "+prefix;
 const vi=id==="present_perfect_continuous"&&f==="negative"?item.vi+" kiểm tra hóa đơn chưa đầy một giờ.":id==="present_continuous"&&f==="negative"?item.vi+" không "+item.tailVi+".":id==="past_continuous"&&f==="negative"?"Lúc 9 giờ hôm qua, "+item.vi.toLowerCase()+" không kiểm tra hóa đơn.":item.vi+" "+(f==="negative"?negative:prefix)+item.tailVi+(f==="question"?" phải không?":".");
 const focus: [string,SemanticRole][]=[[f==="question"?cap(item.first):item.first,pastLink?"linkingVerb":"auxiliary"]];
 if(!pastLink){
  if(item.tail.startsWith("been "))focus.push(["been","auxiliary"]);
  if(item.tail.startsWith("going to "))focus.push(["going to","fixedPhrase"]);
  focus.push([item.tail.startsWith("been ")?"checking":item.tail.startsWith("going to ")?"check":item.tail.split(" ")[0],item.mainRole]);
 }
 let cursor=0;const spans=focus.map(([text,role])=>{const start=en.indexOf(text,cursor);cursor=start+text.length;return {start,text,role};});
 const subjectAt=f==="question"?item.first.length+1:0;
 spans.splice(f==="question"?1:0,0,{start:subjectAt,text:subj,role:"subject"});
 return {en,vi,spans};
}

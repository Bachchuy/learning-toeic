import type {SemanticRole} from "./lessonSemanticRoles";

type SuffixEntry={word:string;ending:string;meaning:string};
type SuffixRecap={signal:string;example:string;role:SemanticRole;label:string;entries:readonly SuffixEntry[]};
const e=(word:string,ending:string,meaning:string):SuffixEntry=>({word,ending,meaning});
export const WORD_FORM_SUFFIX_RECAPS:readonly SuffixRecap[]=[
 {signal:"Đuôi Danh từ phổ biến",example:"production, improvement, convenience, reliability, supervisor",role:"noun",label:"Danh từ",entries:[
  e("production","tion","sự sản xuất"),e("decision","sion","quyết định"),e("improvement","ment","sự cải thiện"),e("acceptance","ance","sự chấp nhận"),e("convenience","ence","sự thuận tiện"),e("reliability","ity","độ tin cậy"),e("kindness","ness","lòng tốt"),e("worker","er","người lao động"),e("supervisor","or","người giám sát")]},
 {signal:"Đuôi Tính từ phổ biến",example:"profitable, responsive, financial, continuous, successful",role:"adjective",label:"Tính từ",entries:[
  e("profitable","able","có lợi nhuận"),e("flexible","ible","linh hoạt"),e("responsive","ive","phản hồi nhanh"),e("financial","al","thuộc tài chính"),e("continuous","ous","liên tục"),e("successful","ful","thành công"),e("economic","ic","thuộc kinh tế"),e("dependent","ent","phụ thuộc")]},
 {signal:"Đuôi Trạng từ",example:"efficient + ly = efficiently, prompt + ly = promptly",role:"adverb",label:"Trạng từ",entries:[e("efficiently","ly","một cách hiệu quả"),e("promptly","ly","một cách nhanh chóng")]},
 {signal:"Đuôi Động từ phổ biến",example:"finalize, participate, strengthen, clarify",role:"verb",label:"Động từ",entries:[
  e("finalize","ize","hoàn tất"),e("organise","ise","tổ chức"),e("participate","ate","tham gia"),e("strengthen","en","tăng cường"),e("clarify","ify","làm rõ")]}
];
export function getSuffixRecap(signal:string,example:string){return WORD_FORM_SUFFIX_RECAPS.find(r=>r.signal===signal&&r.example===example);}

type ReasonToken={text:string;role?:SemanticRole;label?:string};
type Trap={bad:string;good:string;badFocus:string;goodFocus:string;role:SemanticRole;lead:string;pattern:readonly ReasonToken[];badWhy:string;goodWhy:string;takeaway:string;extra?:{sentence:string;focus:string;role:SemanticRole;why:string;pattern:readonly ReasonToken[]}};
export const WORD_FORM_TRAPS:readonly Trap[]=[
 {bad:"We need to hire an additional application.",good:"We need to hire an additional applicant.",badFocus:"application",goodFocus:"applicant",role:"noun",
  lead:"Cả hai từ đều là danh từ. Vì vậy, chỉ xác định từ loại là chưa đủ: hãy hỏi công ty cần tuyển ai hay tuyển cái gì?",
  pattern:[{text:"hire",role:"verb",label:"tuyển dụng"},{text:"an additional",role:"dependent",label:"thêm một"},{text:"NOUN",role:"noun",label:"người được tuyển"}],
  badWhy:"Application nghĩa là đơn xin việc. Công ty có thể nhận đơn, nhưng không tuyển dụng một lá đơn.",
  goodWhy:"Applicant nghĩa là người xin việc. Công ty cần tuyển thêm một ứng viên. An đi với danh từ đếm được số ít trong cụm này.",
  takeaway:"Nếu hai đáp án cùng là danh từ, hãy xét nghĩa (người hay sự vật) và số ít/số nhiều."},
 {bad:"The report was delivered in a timely efficiently.",good:"The report was delivered in a timely manner.",badFocus:"efficiently",goodFocus:"manner",role:"noun",
  lead:"Thấy đuôi -ly, ta dễ nghĩ ngay đến trạng từ. Nhưng timely (kịp thời) trong cụm này là tính từ. Hãy nhìn cả cụm in a ... thay vì chỉ nhìn đuôi từ.",
  pattern:[{text:"in",role:"preposition",label:"giới từ"},{text:"a",role:"determiner",label:"mạo từ"},{text:"timely",role:"adjective",label:"tính từ"},{text:"manner",role:"noun",label:"danh từ"}],
  badWhy:"Cụm a timely còn thiếu danh từ chỉ cách thức. Efficiently (một cách hiệu quả) là trạng từ, nên không thể làm danh từ trung tâm.",
  goodWhy:"Manner nghĩa là cách thức. Timely bổ nghĩa cho manner. Cả cụm in a timely manner nghĩa là một cách kịp thời.",
  takeaway:"Đuôi -ly không quyết định từ loại. Xét từ đó đang mô tả danh từ hay hành động.",
  extra:{sentence:"The report was delivered efficiently.",focus:"efficiently",role:"adverb",why:"Nếu muốn nói báo cáo được chuyển giao một cách hiệu quả, dùng efficiently trực tiếp để bổ nghĩa cho was delivered. Hai câu đúng có nghĩa khác nhau: kịp thời và hiệu quả.",pattern:[{text:"was delivered",role:"verb",label:"được chuyển giao"},{text:"efficiently",role:"adverb",label:"cách thực hiện"}]}},
 {bad:"Please duplication this key.",good:"Please duplicate this key.",badFocus:"duplication",goodFocus:"duplicate",role:"verb",
  lead:"Một số từ có cùng cách viết nhưng khác chức năng. Duplicate có thể là động từ (sao chép) hoặc tính từ (trùng lặp, bản sao). Hãy xem nó đang làm gì trong câu.",
  pattern:[{text:"Please",label:"lời yêu cầu"},{text:"duplicate",role:"verb",label:"hành động"},{text:"this key",role:"object",label:"vật được sao chép"}],
  badWhy:"Duplication nghĩa là sự sao chép (danh từ). Câu này đang yêu cầu ai đó thực hiện một hành động, nên cần động từ nguyên mẫu.",
  goodWhy:"Duplicate là động từ nguyên mẫu trong câu mệnh lệnh. Cả câu nghĩa là: Vui lòng sao chép chiếc chìa khóa này.",
  takeaway:"Đừng học mỗi từ chỉ có một từ loại. Tìm chức năng của nó trong câu.",
  extra:{sentence:"Keep a duplicate copy.",focus:"duplicate",role:"adjective",why:"Ở đây keep mới là động từ chính (giữ lại). Duplicate đứng trước copy và mô tả loại bản sao, nên là tính từ. Nghĩa: Hãy giữ lại một bản sao.",pattern:[{text:"Keep",role:"verb",label:"hành động"},{text:"a",role:"determiner",label:"mạo từ"},{text:"duplicate",role:"adjective",label:"mô tả"},{text:"copy",role:"noun",label:"danh từ"}]}}
];
export function getWordFormTrap(bad:string,good:string){return WORD_FORM_TRAPS.find(t=>t.bad===bad&&t.good===good);}

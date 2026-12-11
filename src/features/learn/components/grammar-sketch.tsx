import { GrammarRelationship } from "./grammar-relationship";

/** Small, original diagrams: examples for orientation, never graded questions. */
export const GRAMMAR_SKETCHES = {
  tenses: {title:"Thời điểm × tính chất", before:["I","work","every day."], after:["I","am working","now."], roles:["Chủ ngữ","Động từ","Thời gian"], note:"Thay đổi dạng động từ để diễn đạt thói quen hoặc việc đang diễn ra.", tone:"violet"},
  word_form:{title:"Một gốc từ, nhiều từ loại",before:["success","successful","successfully"],after:["noun","adjective","adverb"],roles:["Danh từ","Tính từ","Trạng từ"],note:"Vị trí và chức năng trong câu giúp chọn đúng dạng từ.",tone:"blue"},
  subject_verb:{title:"Chủ ngữ dẫn động từ",before:["The manager","works","today."],after:["The managers","work","today."],roles:["Chủ ngữ","Động từ","Thời gian"],note:"Đổi số của chủ ngữ; động từ hiện tại đơn cũng thay đổi.",tone:"teal"},
  passive_voice:{title:"Đổi góc nhìn",before:["They","inspect","the goods."],after:["The goods","are inspected","by them."],roles:["Chủ ngữ","Động từ","Thành phần sau"],note:"Đưa đối tượng chịu tác động lên làm chủ ngữ; dùng be + quá khứ phân từ.",tone:"violet"},
  conjunctions_prepositions:{title:"Mệnh đề hay cụm từ?",before:["because","it rained",""],after:["because of","the rain",""],roles:["Từ nối","Thành phần theo sau",""],note:"Because nối với mệnh đề; because of đi với cụm danh từ.",tone:"amber"},
  gerund_infinitive:{title:"Hai mẫu bổ ngữ động từ",before:["She","enjoys","reading."],after:["She","plans","to read."],roles:["Chủ ngữ","Động từ chính","Bổ ngữ"],note:"Động từ chính quyết định mẫu V-ing hoặc to V; không dùng thay thế tùy ý.",tone:"teal"},
  participles:{title:"Cảm xúc và tác nhân",before:["The lesson","is","interesting."],after:["The students","are","interested."],roles:["Chủ ngữ","Be","Tính từ"],note:"Trong cặp này, -ing mô tả điều gây cảm xúc, -ed mô tả người cảm nhận.",tone:"violet"},
  relative_clauses:{title:"Nối thêm thông tin",before:["The clerk","works here.",""],after:["The clerk","who works here","is helpful."],roles:["Danh từ","Thông tin bổ sung","Vị ngữ"],note:"Mệnh đề quan hệ bổ nghĩa cho danh từ đứng trước.",tone:"blue"},
  conditionals:{title:"Điều kiện → kết quả",before:["If it rains,","we will stay","inside."],after:["If it rained,","we would stay","inside."],roles:["Điều kiện","Kết quả","Nơi chốn"],note:"Hai mẫu minh họa điều kiện có khả năng xảy ra và giả định ít thực tế hơn.",tone:"amber"},
  comparisons:{title:"Đặt hai đối tượng cạnh nhau",before:["A","is faster than","B."],after:["A","is as fast as","B."],roles:["Đối tượng A","So sánh","Đối tượng B"],note:"So sánh hơn và so sánh bằng dùng cấu trúc khác nhau.",tone:"teal"},
  nouns_pronouns:{title:"Thay thế danh từ",before:["The documents","are","ready."],after:["They","are","ready."],roles:["Chủ ngữ","Động từ","Bổ ngữ"],note:"Đại từ they thay thế cụm danh từ số nhiều trong ví dụ này.",tone:"blue"},
  adjectives_adverbs:{title:"Bổ nghĩa đúng vị trí",before:["a","careful","driver"],after:["drives","carefully",""],roles:["Thành phần trước","Từ bổ nghĩa","Thành phần sau"],note:"Careful bổ nghĩa cho danh từ driver; carefully bổ nghĩa cho động từ drives.",tone:"teal"},
  modals:{title:"Thêm sắc thái cho động từ",before:["You","can","leave."],after:["You","must","leave."],roles:["Chủ ngữ","Modal","Nguyên mẫu"],note:"Can và must mang sắc thái khác nhau; động từ theo sau ở dạng nguyên mẫu.",tone:"violet"},
  inversion:{title:"Thay đổi trật tự",before:["I","have never","seen it."],after:["Never","have I","seen it."],roles:["Đầu câu","Cụm trung tâm","Phần còn lại"],note:"Khi never đứng đầu trong kiểu đảo ngữ này, trợ động từ đứng trước chủ ngữ.",tone:"amber"},
  collocations:{title:"Các từ thường đi cùng nhau",before:["make","a decision",""],after:["take","a break",""],roles:["Động từ","Cụm danh từ",""],note:"Học cả cụm tự nhiên, không dịch máy móc từng từ.",tone:"blue"},
  parallel_structure:{title:"Đồng dạng trong danh sách",before:["read","write","speak"],after:["reading","writing","speaking"],roles:["Thành phần 1","Thành phần 2","Thành phần 3"],note:"Các thành phần song song cần có cấu trúc tương ứng trong cùng danh sách.",tone:"violet"},
} as const;
const tones={violet:["#F3ECFF","#6D28D9"],blue:["#EAF1FF","#1D4ED8"],teal:["#E4F7F2","#0F766E"],amber:["#FFF1DB","#92400E"]} as const;
export function GrammarSketch({tagCode,alternate=false,compact=false}:{tagCode:string;alternate?:boolean;compact?:boolean}){
 const sketch=GRAMMAR_SKETCHES[tagCode as keyof typeof GRAMMAR_SKETCHES];
 if(!sketch)return null;
 const [bg,ink]=tones[sketch.tone],words=alternate?sketch.after:sketch.before;
 return <figure aria-label={sketch.title+" — ví dụ minh họa"} className={`relative overflow-hidden rounded-2xl ${compact?"p-3":"p-4 sm:p-5"}`} style={{backgroundColor:bg,color:ink}}>
   <div aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 size-36 rounded-full border-[20px] border-current opacity-[.06]"/>
   <figcaption className="relative text-xs font-bold tracking-wide">{sketch.title}</figcaption>
   <GrammarRelationship tagCode={tagCode} alternate={alternate}/>
   <div className={`relative mt-2 flex flex-wrap items-center justify-center gap-1.5 ${compact?"min-h-12":"min-h-16"}`} lang="en">
     {words.map((word,i)=>word?<span key={i} className={`rounded-lg border px-2.5 py-2 text-center font-bold break-words ${compact?"text-xs":"text-base sm:text-lg"} ${i===1?"text-white":"bg-white"}`} style={{borderColor:ink,...(i===1?{backgroundColor:ink}:{color:"#17233D"})}}>{word}</span>:null)}
   </div>
   {!compact&&<p className="relative mt-2 text-sm leading-relaxed text-[#17233D]">{sketch.note}</p>}
 </figure>;
}

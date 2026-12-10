import { CANONICAL_GRAMMAR_TAGS } from "./grammarTags";

export function resolveTutorTopic(name:string):string|null {
  const normalized=name.trim().toLocaleLowerCase("vi");
  const matching=Object.values(CANONICAL_GRAMMAR_TAGS).filter(t=>
    [t.tagCode,t.nameVi,t.fullNameVi,t.shortName,t.nameEn].some(s=>s.toLocaleLowerCase("vi")===normalized));
  return matching.length===1?matching[0].tagCode:null;
}

const PROMPTS:Record<string,readonly string[]>={
  word_form:["Chỗ trống đảm nhiệm chức năng gì trong cụm từ hoặc câu?","Các phương án thuộc những từ loại nào?"],
  tenses:["Xác định động từ chính và thời điểm của hành động.","Hành động xảy ra một lần, lặp lại hay có quan hệ với một mốc khác?"],
  subject_verb:["Chủ ngữ chính là gì? Tạm bỏ qua cụm bổ nghĩa.","Chủ ngữ và động từ có hòa hợp về số và ngôi không?"],
  passive_voice:["Ai thực hiện hành động, ai hoặc cái gì chịu tác động?","Cấu trúc động từ có phù hợp với ý nghĩa của câu không?"],
  modals:["Câu diễn đạt khả năng, nghĩa vụ, lời khuyên hay giả định?","Kiểm tra dạng động từ đi kèm."],
  gerund_infinitive:["Động từ hoặc giới từ nào chi phối chỗ trống?","Kiểm tra cấu trúc và ý nghĩa của từng dạng động từ."],
  participles:["Thành phần được bổ nghĩa là gì?","Quan hệ giữa thành phần đó và hành động là chủ động hay bị động?"],
  relative_clauses:["Mệnh đề bổ nghĩa cho thành phần nào?","Trong mệnh đề, thành phần nào đang thiếu?"],
  conditionals:["Xác định điều kiện và kết quả.","Mốc thời gian và mức độ giả định của hai vế là gì?"],
  comparisons:["Hai đối tượng hoặc mức độ nào được so sánh?","Cấu trúc ở hai phía có tương ứng không?"],
  conjunctions_prepositions:["Sau chỗ trống là cụm từ hay mệnh đề?","Hai thành phần có quan hệ nguyên nhân, đối lập hay quan hệ khác?"],
  nouns_pronouns:["Từ cần điền thay thế hay bổ nghĩa cho thành phần nào?","Kiểm tra số, tính đếm được và chức năng trong câu."],
  adjectives_adverbs:["Thành phần nào cần được bổ nghĩa?","Phương án nào phù hợp với chức năng đó?"],
  inversion:["Xác định thành phần được đưa lên đầu câu.","Kiểm tra vị trí chủ ngữ, trợ động từ và động từ chính."],
  collocations:["Đọc toàn bộ cụm chứa chỗ trống.","Cân nhắc nghĩa và cách kết hợp từ, không chỉ dịch từng từ."],
  parallel_structure:["Tìm các thành phần được nối hoặc liệt kê.","Các thành phần có đồng dạng về cấu trúc và chức năng không?"],
};
/** No access to stem, choices, answer key or explanation; only a public topic label. */
export function getTutorPrompts(topicName:string):readonly string[]{
  return PROMPTS[resolveTutorTopic(topicName)??""]??["Xác định cấu trúc chính và vai trò của chỗ trống.","Đọc lại toàn câu rồi loại phương án không phù hợp về nghĩa hoặc cấu trúc."];
}
export interface TutorAttempt{tag_name_vi:string;selected_index:number|null;is_correct:boolean|null}
export interface TutorTopicSummary{tagCode:string|null;name:string;answered:number;wrong:number}
export function summarizeTutorErrors(attempts:readonly TutorAttempt[]):TutorTopicSummary[]{
  const groups=new Map<string,TutorTopicSummary>();
  for(const a of attempts){
    if(a.selected_index===null||!Number.isInteger(a.selected_index)||a.selected_index<0||a.selected_index>3||typeof a.is_correct!=="boolean")continue;
    const tagCode=resolveTutorTopic(a.tag_name_vi);
    const name=tagCode?CANONICAL_GRAMMAR_TAGS[tagCode].fullNameVi:a.tag_name_vi.trim()||"Chưa rõ chủ điểm";
    const key=tagCode??"unknown:"+name;
    const g=groups.get(key)??{tagCode,name,answered:0,wrong:0};
    g.answered++;g.wrong+=Number(!a.is_correct);groups.set(key,g);
  }
  return [...groups.values()].filter(g=>g.wrong>0).sort((a,b)=>b.wrong-a.wrong||b.wrong/b.answered-a.wrong/a.answered||a.name.localeCompare(b.name,"vi"));
}

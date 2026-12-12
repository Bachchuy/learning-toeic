// Original TOEIC-context examples. Grounding: Murphy, English Grammar in Use,
// 5th ed. (2019), Units 2, 3, 4, 19, 49 and Appendix 6; see TENSES_GOLDEN_REFERENCE_PLAN.md.
import type {SemanticRole,SemanticSpan} from "./lessonSemanticRoles";
export const PRESENT_SIMPLE_FORMS=["affirmative","negative","question"] as const;
export type PresentSimpleForm=typeof PRESENT_SIMPLE_FORMS[number];
export type PresentSimpleKind="verb"|"be";
type Example={en:string;vi:string;roles:readonly [string,SemanticRole][]};
const e=(en:string,vi:string,roles:Example["roles"]):Example=>({en,vi,roles});
type FormLesson={formula:string;rule:string;examples:readonly Example[]};
export const PRESENT_SIMPLE:Record<PresentSimpleKind,Record<PresentSimpleForm,FormLesson>>={
 verb:{
  affirmative:{formula:"S + V / V(s/es)",rule:"I, you, we, they dùng động từ nguyên mẫu. He, she, it và chủ ngữ ngôi ba số ít thường thêm -s hoặc -es.",examples:[
   e("They check invoices every morning.","Họ kiểm tra hóa đơn mỗi sáng.",[["They","subject"],["check","verb"]]),
   e("She checks invoices every morning.","Cô ấy kiểm tra hóa đơn mỗi sáng.",[["She","subject"],["checks","verb"]])]},
  negative:{formula:"S + do/does + not + V-inf",rule:"Dùng do not (don't) với I, you, we, they; does not (doesn't) với he, she, it. Sau do/does, động từ chính trở về nguyên mẫu.",examples:[
   e("They do not check invoices on Sundays.","Họ không kiểm tra hóa đơn vào Chủ nhật.",[["do not","auxiliary"],["check","verb"]]),
   e("She does not check invoices on Sundays.","Cô ấy không kiểm tra hóa đơn vào Chủ nhật.",[["does not","auxiliary"],["check","verb"]])]},
  question:{formula:"Do/Does + S + V-inf?",rule:"Đưa do/does lên trước chủ ngữ để hỏi có/không; động từ chính giữ nguyên mẫu. Không thêm -s vào động từ sau does.",examples:[
   e("Do they check invoices every morning?","Họ có kiểm tra hóa đơn mỗi sáng không?",[["Do","auxiliary"],["they","subject"],["check","verb"]]),
   e("Does she check invoices every morning?","Cô ấy có kiểm tra hóa đơn mỗi sáng không?",[["Does","auxiliary"],["she","subject"],["check","verb"]])]}
 },
 be:{
  affirmative:{formula:"S + am/is/are + ...",rule:"I đi với am; he, she, it và chủ ngữ ngôi ba số ít đi với is; you, we, they đi với are. Be có thể nối chủ ngữ với đặc điểm, danh tính hoặc vị trí.",examples:[
   e("I am ready.","Tôi đã sẵn sàng.",[["I","subject"],["am","linkingVerb"]]),
   e("The office is quiet.","Văn phòng yên tĩnh.",[["The office","subject"],["is","linkingVerb"]]),
   e("They are at work.","Họ đang ở nơi làm việc.",[["They","subject"],["are","linkingVerb"]])]},
  negative:{formula:"S + am/is/are + not + ...",rule:"Thêm not ngay sau am/is/are. Không dùng do hoặc does để phủ định be trong những mẫu này.",examples:[
   e("I am not ready.","Tôi chưa sẵn sàng.",[["am not","linkingVerb"]]),
   e("The office is not quiet.","Văn phòng không yên tĩnh.",[["is not","linkingVerb"]]),
   e("They are not at work.","Họ không ở nơi làm việc.",[["are not","linkingVerb"]])]},
  question:{formula:"Am/Is/Are + S + ...?",rule:"Đưa am/is/are lên trước chủ ngữ. Không cần do/does để hỏi với be.",examples:[
   e("Am I ready?","Tôi đã sẵn sàng chưa?",[["Am","linkingVerb"],["I","subject"]]),
   e("Is the office quiet?","Văn phòng có yên tĩnh không?",[["Is","linkingVerb"],["the office","subject"]]),
   e("Are they at work?","Họ có ở nơi làm việc không?",[["Are","linkingVerb"],["they","subject"]])]}
 }
};
export function presentSimpleSpans(example:Example):SemanticSpan[]{
 let cursor=0;
 return example.roles.map(([text,role])=>{const start=example.en.indexOf(text,cursor);cursor=start+text.length;return {start,text,role};});
}
export function presentSimpleInitialForm(step?:string|null):PresentSimpleForm{
 return step==="present_simple-negative"?"negative":step==="present_simple-question"?"question":"affirmative";
}

/** Original office-based teaching examples. Not official questions or a grading engine. */
export const MOMENTS = ["past","present","future"] as const;
export const ASPECTS = [{id:"simple",label:"Đơn"},{id:"continuous",label:"Tiếp diễn"},{id:"perfect",label:"Hoàn thành"},{id:"perfect_continuous",label:"Hoàn thành tiếp diễn"}] as const;
export type Aspect=typeof ASPECTS[number]["id"];
export const MOMENT_LABELS=["Quá khứ","Hiện tại","Tương lai"] as const;
export const TENSE_DEMOS:Record<string,{en:string;vi:string;context:string}>={
 past_simple:{en:"The clerk checked the invoices yesterday.",vi:"Nhân viên đã kiểm tra hóa đơn hôm qua.",context:"Một việc đã xảy ra trong quá khứ."},
 past_continuous:{en:"The clerk was checking the invoices at 9 yesterday.",vi:"Nhân viên đang kiểm tra hóa đơn lúc 9 giờ hôm qua.",context:"Đang diễn ra quanh một mốc quá khứ."},
 past_perfect:{en:"The clerk had checked the invoices before the meeting began.",vi:"Nhân viên đã kiểm tra hóa đơn trước khi cuộc họp bắt đầu.",context:"Hoàn tất trước mốc quá khứ là cuộc họp."},
 past_perfect_continuous:{en:"The clerk had been checking invoices for an hour before the meeting began.",vi:"Nhân viên đã kiểm tra hóa đơn suốt một giờ trước khi cuộc họp bắt đầu.",context:"Nhấn mạnh khoảng thời gian kéo dài tới mốc quá khứ."},
 present_simple:{en:"The clerk checks invoices every morning.",vi:"Nhân viên kiểm tra hóa đơn mỗi sáng.",context:"Thói quen lặp lại."},
 present_continuous:{en:"The clerk is checking the invoices now.",vi:"Nhân viên đang kiểm tra hóa đơn.",context:"Một việc đang diễn ra ở hiện tại."},
 present_perfect:{en:"The clerk has checked the invoices, so they are ready for payment.",vi:"Nhân viên đã kiểm tra hóa đơn, nên chúng đã sẵn sàng để thanh toán.",context:"Việc đã hoàn thành có kết quả liên quan hiện tại."},
 present_perfect_continuous:{en:"The clerk has been checking invoices for an hour.",vi:"Nhân viên đã kiểm tra hóa đơn suốt một giờ.",context:"Quá trình kéo dài tới hiện tại."},
 future_simple:{en:"The clerk will check the invoices tomorrow.",vi:"Nhân viên sẽ kiểm tra hóa đơn ngày mai.",context:"Một việc trong tương lai."},
 future_continuous:{en:"The clerk will be checking the invoices at 9 tomorrow.",vi:"Nhân viên sẽ đang kiểm tra hóa đơn lúc 9 giờ ngày mai.",context:"Đang diễn ra quanh một mốc tương lai."},
 future_perfect:{en:"The clerk will have checked the invoices by noon tomorrow.",vi:"Nhân viên sẽ kiểm tra xong hóa đơn chậm nhất trưa mai.",context:"Hoàn tất trước hoặc vào mốc tương lai."},
 future_perfect_continuous:{en:"By noon tomorrow, the clerk will have been checking invoices for two hours.",vi:"Đến trưa mai, nhân viên sẽ đã kiểm tra hóa đơn được hai giờ.",context:"Quá trình kéo dài tới một mốc tương lai."}
};
export const SENTENCES=[
 {id:"active",label:"Chủ động",chunks:[{id:"subject",text:"The clerk",role:"Chủ ngữ"},{id:"verb",text:"checks",role:"Động từ"},{id:"object",text:"the invoices.",role:"Tân ngữ"}],note:"Chủ ngữ thực hiện hành động."},
 {id:"passive",label:"Bị động",chunks:[{id:"object",text:"The invoices",role:"Chủ ngữ mới"},{id:"aux",text:"are",role:"Be"},{id:"verb",text:"checked",role:"V3"},{id:"subject",text:"by the clerk.",role:"Tác nhân"}],note:"Đối tượng được đưa lên làm chủ ngữ; are + checked. Thì hiện tại đơn vẫn được giữ."},
 {id:"negative",label:"Phủ định",chunks:[{id:"subject",text:"The clerk",role:"Chủ ngữ"},{id:"aux",text:"does not",role:"Trợ động từ + not"},{id:"verb",text:"check",role:"Nguyên mẫu"},{id:"object",text:"the invoices.",role:"Tân ngữ"}],note:"Does đã mang dấu hiệu ngôi thứ ba số ít nên động từ chính trở về check."}
] as const;
export const WORD_SLOTS=[
 {role:"Danh từ",before:"The project was a great",word:"success",after:".",why:"Sau a great cần danh từ số ít; success có thể dùng đếm được trong nghĩa một thành công."},
 {role:"Tính từ",before:"It was a",word:"successful",after:"project.",why:"Tính từ successful đứng trước danh từ project."},
 {role:"Trạng từ",before:"The team completed the project",word:"successfully",after:".",why:"Trạng từ successfully bổ nghĩa cho hành động completed."}
] as const;
export const CONDITIONS=[
 {label:"Quy luật",type:"Loại 0",if:"If an invoice is overdue,",result:"the system sends a reminder.",vi:"Nếu hóa đơn quá hạn, hệ thống gửi lời nhắc.",pattern:"If + hiện tại đơn, hiện tại đơn",note:"Giả sử đây là quy tắc tự động của hệ thống."},
 {label:"Khả năng",type:"Loại 1",if:"If the invoice arrives today,",result:"we will pay it tomorrow.",vi:"Nếu hóa đơn đến hôm nay, chúng tôi sẽ thanh toán ngày mai.",pattern:"If + hiện tại đơn, will + V",note:"Một khả năng trong hiện tại hoặc tương lai."},
 {label:"Giả định",type:"Loại 2",if:"If we had more time,",result:"we would check every invoice.",vi:"Nếu có thêm thời gian, chúng tôi sẽ kiểm tra mọi hóa đơn.",pattern:"If + quá khứ đơn, would + V",note:"Giả định xa thực tế ở hiện tại."},
 {label:"Trái quá khứ",type:"Loại 3",if:"If we had checked the invoice,",result:"we would have noticed the error.",vi:"Nếu đã kiểm tra hóa đơn, chúng tôi hẳn đã nhận ra lỗi.",pattern:"If + had + V3, would have + V3",note:"Giả định trái với sự việc đã xảy ra."}
] as const;
export function matchesAssembly(expected:readonly {id:string}[],actual:readonly string[]){return expected.length===actual.length&&expected.every((c,i)=>c.id===actual[i]);}

// Explicitly authored transformations of fixed teaching examples, not a general conjugator.
export type DemoForm="affirmative"|"negative"|"question";
const TENSE_OTHER_FORMS:Record<string,Record<Exclude<DemoForm,"affirmative">,{en:string;vi:string}>>={
 past_simple:{negative:{en:"The clerk did not check the invoices yesterday.",vi:"Nhân viên không kiểm tra hóa đơn hôm qua."},question:{en:"Did the clerk check the invoices yesterday?",vi:"Nhân viên có kiểm tra hóa đơn hôm qua không?"}},
 past_continuous:{negative:{en:"The clerk was not checking the invoices at 9 yesterday.",vi:"Lúc 9 giờ hôm qua, nhân viên không đang kiểm tra hóa đơn."},question:{en:"Was the clerk checking the invoices at 9 yesterday?",vi:"Lúc 9 giờ hôm qua, nhân viên có đang kiểm tra hóa đơn không?"}},
 past_perfect:{negative:{en:"The clerk had not checked the invoices before the meeting began.",vi:"Nhân viên chưa kiểm tra hóa đơn trước khi cuộc họp bắt đầu."},question:{en:"Had the clerk checked the invoices before the meeting began?",vi:"Nhân viên đã kiểm tra hóa đơn trước khi cuộc họp bắt đầu chưa?"}},
 past_perfect_continuous:{negative:{en:"The clerk had not been checking invoices for an hour before the meeting began.",vi:"Trước khi cuộc họp bắt đầu, nhân viên chưa kiểm tra hóa đơn liên tục được một giờ."},question:{en:"Had the clerk been checking invoices for an hour before the meeting began?",vi:"Trước khi cuộc họp bắt đầu, nhân viên đã kiểm tra hóa đơn liên tục được một giờ chưa?"}},
 present_simple:{negative:{en:"The clerk does not check invoices every morning.",vi:"Nhân viên không kiểm tra hóa đơn vào mỗi buổi sáng."},question:{en:"Does the clerk check invoices every morning?",vi:"Nhân viên có kiểm tra hóa đơn mỗi sáng không?"}},
 present_continuous:{negative:{en:"The clerk is not checking the invoices now.",vi:"Hiện giờ nhân viên không kiểm tra hóa đơn."},question:{en:"Is the clerk checking the invoices now?",vi:"Hiện giờ nhân viên có đang kiểm tra hóa đơn không?"}},
 present_perfect:{negative:{en:"The clerk has not checked the invoices yet.",vi:"Nhân viên vẫn chưa kiểm tra hóa đơn."},question:{en:"Has the clerk checked the invoices yet?",vi:"Nhân viên đã kiểm tra hóa đơn chưa?"}},
 present_perfect_continuous:{negative:{en:"The clerk has not been checking invoices for an hour.",vi:"Nhân viên chưa kiểm tra hóa đơn liên tục được một giờ."},question:{en:"Has the clerk been checking invoices for an hour?",vi:"Nhân viên đã kiểm tra hóa đơn liên tục được một giờ chưa?"}},
 future_simple:{negative:{en:"The clerk will not check the invoices tomorrow.",vi:"Nhân viên sẽ không kiểm tra hóa đơn ngày mai."},question:{en:"Will the clerk check the invoices tomorrow?",vi:"Nhân viên sẽ kiểm tra hóa đơn ngày mai chứ?"}},
 future_continuous:{negative:{en:"The clerk will not be checking the invoices at 9 tomorrow.",vi:"Lúc 9 giờ ngày mai, nhân viên sẽ không đang kiểm tra hóa đơn."},question:{en:"Will the clerk be checking the invoices at 9 tomorrow?",vi:"Lúc 9 giờ ngày mai, nhân viên sẽ đang kiểm tra hóa đơn chứ?"}},
 future_perfect:{negative:{en:"The clerk will not have checked the invoices by noon tomorrow.",vi:"Đến trưa mai, nhân viên sẽ chưa kiểm tra xong hóa đơn."},question:{en:"Will the clerk have checked the invoices by noon tomorrow?",vi:"Đến trưa mai, nhân viên sẽ kiểm tra xong hóa đơn chứ?"}},
 future_perfect_continuous:{negative:{en:"By noon tomorrow, the clerk will not have been checking invoices for two hours.",vi:"Đến trưa mai, nhân viên sẽ chưa kiểm tra hóa đơn liên tục được hai giờ."},question:{en:"By noon tomorrow, will the clerk have been checking invoices for two hours?",vi:"Đến trưa mai, nhân viên sẽ kiểm tra hóa đơn liên tục được hai giờ chứ?"}}
};
export function getTenseDemo(id:string,form:DemoForm){
 const affirmative=TENSE_DEMOS[id];if(!affirmative)return undefined;
 if(form==="affirmative")return affirmative;
 const alternate=TENSE_OTHER_FORMS[id]?.[form];if(!alternate)return undefined;
 return {...alternate,context:form==="negative"?"Phủ định nội dung của câu trong phạm vi thời gian đã nêu.":"Hỏi liệu nội dung của câu có đúng trong phạm vi thời gian đã nêu hay không."};
}

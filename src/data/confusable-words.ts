import type {ContrastGroup} from "@/core/confusable-words";
// Original pilot examples and exercises; source references substantiate usage distinctions, not authorship.
export const CONTRAST_GROUPS:ContrastGroup[]=[
 {id:"affect-effect",title:"affect · effect",focus:"Từ loại và quan hệ tác động – kết quả",note:"Ở cách dùng phổ biến: affect là động từ, effect là danh từ. Effect cũng có thể là động từ với nghĩa tạo ra/thực hiện (effect a change); affect có nghĩa danh từ chuyên ngành tâm lý.",
 words:[
 {word:"affect",pos:"động từ",meaning:"ảnh hưởng đến",pattern:"affect + đối tượng",example:"The delay may affect our delivery schedule.",translation:"Sự chậm trễ có thể ảnh hưởng đến lịch giao hàng."},
 {word:"effect",pos:"danh từ",meaning:"tác động, kết quả",pattern:"have an effect on + đối tượng",example:"The new policy had an effect on sales.",translation:"Chính sách mới đã tác động đến doanh số."}],
 sources:[{label:"Cambridge · Affect or effect?",url:"https://dictionary.cambridge.org/grammar/british-grammar/affect-or-effect"}],
 questions:[
 {id:"ae-1",sentence:"The power outage could ____ the checkout process by slowing down card payments.",options:["effect","affect"],correct:"affect",reason:"Sau could cần động từ nguyên mẫu; câu nói về ảnh hưởng đến quy trình thanh toán, không phải tạo ra quy trình."},
 {id:"ae-2",sentence:"The price reduction had a positive ____ on demand.",options:["effect","affect"],correct:"effect",reason:"Sau a positive cần danh từ; have an effect on diễn đạt tác động."}]},
 {id:"rise-raise",title:"rise · raise",focus:"Nội động từ và ngoại động từ",note:"Khi nói về sự tăng lên: rise không nhận tân ngữ trực tiếp; raise thường có tân ngữ. Rise → rose → risen; raise → raised → raised.",
 words:[
 {word:"rise",pos:"động từ",meaning:"tăng lên",pattern:"chủ thể + rise",example:"Operating costs may rise next quarter.",translation:"Chi phí vận hành có thể tăng trong quý tới."},
 {word:"raise",pos:"động từ",meaning:"làm tăng, nâng lên",pattern:"raise + tân ngữ",example:"The supplier plans to raise its prices.",translation:"Nhà cung cấp dự định tăng giá."}],
 sources:[{label:"Cambridge · Raise or rise?",url:"https://dictionary.cambridge.org/grammar/british-grammar/raise-or-rise"}],
 questions:[
 {id:"rr-1",sentence:"Demand for the new model is expected to ____ steadily.",options:["rise","raise"],correct:"rise",reason:"Demand tự tăng lên; không có tân ngữ trực tiếp sau động từ."},
 {id:"rr-2",sentence:"The board agreed to ____ the annual budget.",options:["rise","raise"],correct:"raise",reason:"The annual budget là tân ngữ: hội đồng làm tăng ngân sách."}]},
 {id:"economic-economical",title:"economic · economical",focus:"Nét nghĩa của tính từ",note:"Economic thường liên quan đến nền kinh tế, cũng có thể chỉ tính khả thi về kinh tế. Economical nhấn mạnh tiết kiệm tài nguyên hoặc chi phí; không coi hai từ luôn đối lập tuyệt đối.",
 words:[
 {word:"economic",pos:"tính từ",meaning:"thuộc kinh tế",pattern:"economic growth / policy",example:"The report examines regional economic growth.",translation:"Báo cáo xem xét tăng trưởng kinh tế của khu vực."},
 {word:"economical",pos:"tính từ",meaning:"tiết kiệm",pattern:"economical use of resources",example:"The new printer is economical with ink.",translation:"Máy in mới sử dụng mực tiết kiệm."}],
 sources:[{label:"Cambridge · Economic or economical?",url:"https://dictionary.cambridge.org/grammar/british-grammar/economic-or-economical"}],
 questions:[
 {id:"ee-1",sentence:"The ministry published its latest ____ growth forecast.",options:["economical","economic"],correct:"economic",reason:"Economic growth là tăng trưởng kinh tế, không phải mức độ tiết kiệm."},
 {id:"ee-2",sentence:"Which adjective specifically means using little fuel or money? ____",options:["economical","economic"],correct:"economical",reason:"Economical nhấn mạnh sử dụng ít tài nguyên hoặc chi phí. Đây là câu hỏi nét nghĩa cụ thể."}]},
 {id:"advice-advise",title:"advice · advise",focus:"Danh từ không đếm được và động từ",note:"Advice là danh từ không đếm được: a piece of advice. Advise là động từ; có thể dùng advise someone to do something.",
 words:[
 {word:"advice",pos:"danh từ",meaning:"lời khuyên",pattern:"ask for / give advice",example:"Please seek legal advice before signing.",translation:"Hãy xin tư vấn pháp lý trước khi ký."},
 {word:"advise",pos:"động từ",meaning:"khuyên, tư vấn",pattern:"advise someone to + động từ",example:"We advise applicants to arrive early.",translation:"Chúng tôi khuyên ứng viên đến sớm."}],
 sources:[{label:"Cambridge · Advice or advise?",url:"https://dictionary.cambridge.org/grammar/british-grammar/advice-or-advise"}],
 questions:[
 {id:"aa-1",sentence:"The consultant offered some useful ____.",options:["advise","advice"],correct:"advice",reason:"Some useful đứng trước danh từ; advice không đếm được."},
 {id:"aa-2",sentence:"The manager will ____ staff to back up their files.",options:["advise","advice"],correct:"advise",reason:"Sau will cần động từ nguyên mẫu; advise staff to do something."}]},
 {id:"lend-borrow",title:"lend · borrow",focus:"Hướng chuyển giao vật hoặc tiền",note:"Lend nhìn từ phía người cho mượn; borrow nhìn từ phía người mượn. Không nhầm hướng của to và from.",
 words:[
 {word:"lend",pos:"động từ",meaning:"cho mượn, cho vay",pattern:"lend something to someone",example:"The IT team can lend a laptop to each visitor.",translation:"Nhóm CNTT có thể cho mỗi khách mượn một máy tính."},
 {word:"borrow",pos:"động từ",meaning:"mượn, vay",pattern:"borrow something from someone",example:"We need to borrow equipment from another office.",translation:"Chúng ta cần mượn thiết bị từ văn phòng khác."}],
 sources:[{label:"Cambridge · Lend and borrow",url:"https://dictionary.cambridge.org/grammar/british-grammar/word-choice-lend-and-borrow"}],
 questions:[
 {id:"lb-1",sentence:"Could we ____ a projector from the training department?",options:["borrow","lend"],correct:"borrow",reason:"We là bên nhận máy chiếu để dùng tạm; from chỉ bên cung cấp."},
 {id:"lb-2",sentence:"The bank agreed to ____ money to the start-up.",options:["borrow","lend"],correct:"lend",reason:"Ngân hàng là bên cho vay; to chỉ bên nhận tiền."}]},
 {id:"assure-ensure-insure",title:"assure · ensure · insure",focus:"Trấn an, bảo đảm và bảo hiểm",note:"Các nét nghĩa có phần giao nhau. Assure thường dùng để làm người khác yên tâm; ensure bảo đảm kết quả; insure thường chỉ bảo hiểm và cũng có thể mang nghĩa ensure trong Anh-Mỹ. Không chấm sai cách dùng Anh-Mỹ chỉ vì khác chính tả.",
 words:[
 {word:"assure",pos:"động từ",meaning:"cam đoan, làm yên tâm",pattern:"assure someone that …",example:"We assure clients that their records remain confidential.",translation:"Chúng tôi cam đoan với khách hàng rằng hồ sơ của họ được bảo mật."},
 {word:"ensure",pos:"động từ",meaning:"bảo đảm điều xảy ra",pattern:"ensure that …",example:"Please ensure that all doors are locked.",translation:"Hãy bảo đảm mọi cửa đều đã khóa."},
 {word:"insure",pos:"động từ",meaning:"mua/cung cấp bảo hiểm",pattern:"insure property against risk",example:"The company will insure the warehouse against fire.",translation:"Công ty sẽ mua bảo hiểm cháy cho nhà kho."}],
 sources:[{label:"Cambridge · assure",url:"https://dictionary.cambridge.org/dictionary/english/assure"},{label:"Cambridge · ensure",url:"https://dictionary.cambridge.org/dictionary/english/ensure"},{label:"Cambridge · insure",url:"https://dictionary.cambridge.org/dictionary/english/insure"}],
 questions:[
 {id:"aei-1",sentence:"I can ____ you that your refund has been processed.",options:["ensure","assure","insure"],correct:"assure",reason:"Assure you that là cấu trúc cam đoan với một người."},
 {id:"aei-2",sentence:"Which spelling is conventional in British English for making sure something happens? ____",options:["insure","ensure"],correct:"ensure",reason:"Ensure là chính tả thông thường trong Anh-Anh ở nghĩa bảo đảm. Insure cũng được dùng với nghĩa này trong Anh-Mỹ."},
 {id:"aei-3",sentence:"The firm pays a premium to ____ its delivery vehicles against theft.",options:["assure","ensure","insure"],correct:"insure",reason:"Premium và against theft xác lập ngữ cảnh hợp đồng bảo hiểm."}]}
];

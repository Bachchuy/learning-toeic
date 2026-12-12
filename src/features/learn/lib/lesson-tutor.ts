import type {LessonMicroModule} from "@/core/grammarLessons";
import type {SemanticRole,SemanticSpan} from "@/core/lessonSemanticRoles";

/** Original, public lesson examples only. No exam or server-graded question data. */
export type TutorChoice = { label:string; feedback:string };
export type TutorStep = { sentence:string; prompt:string; choices:readonly TutorChoice[]; correct:number; hint:string; promptRoles?:readonly {text:string;role:SemanticRole}[]; solutionRoles?:readonly {text:string;role:SemanticRole;within?:string}[] };
const step=(sentence:string,prompt:string,labels:readonly string[],correct:number,feedback:readonly string[],hint:string):TutorStep=>({sentence,prompt,choices:labels.map((label,i)=>({label,feedback:feedback[i]})),correct,hint});
export const LESSON_TUTOR_STEPS:Record<string,readonly [TutorStep,TutorStep]>={
 word_form:[
 {...step("The project was a ___ success.","Chọn từ phù hợp để diễn đạt dự án thành công lớn.",["remark","remarkable","remarkably"],1,["Remark là danh từ hoặc động từ; không diễn đạt đặc điểm cần có trong cụm này.","Remarkable là tính từ bổ nghĩa cho success (danh từ). Cấu trúc: a + tính từ + danh từ. A remarkable success nghĩa là một thành công đáng kể.","Remarkably là trạng từ; ở đây cần tính từ trực tiếp mô tả danh từ success."],"Danh từ success đã có; hãy chọn từ mô tả mức độ nổi bật của thành công."),promptRoles:[{text:"a",role:"determiner"},{text:"success",role:"noun"}],solutionRoles:[{text:"a",role:"determiner"},{text:"remarkable",role:"adjective"},{text:"success",role:"noun"}]},
 {...step("The team completed the task ___.","Chọn dạng từ phù hợp với nghĩa hoàn thành thành công.",["successful","successfully","success"],1,["Successful là tính từ; ở đây cần mô tả cách hoàn thành.","Successfully là trạng từ bổ nghĩa cho completed.","Success là danh từ, không trực tiếp mô tả cách hoàn thành trong mẫu này."],"Hỏi: hoàn thành như thế nào?"),promptRoles:[{text:"completed",role:"verb"}],solutionRoles:[{text:"completed",role:"verb"},{text:"successfully",role:"adverb"}]}],
 tenses:[
 {...step("The receptionist answers calls every afternoon.","Câu này mô tả điều gì?",["Việc đang diễn ra đúng lúc nói","Thói quen lặp lại","Việc hoàn tất trước một mốc quá khứ"],1,["Câu không khẳng định nhân viên đang nghe điện thoại ngay lúc nói.","Every afternoon chỉ tần suất lặp lại, phù hợp hiện tại đơn.","Không có mốc quá khứ thứ hai hay quan hệ trước mốc."],"Hãy xét công việc này diễn ra thường xuyên hay chỉ ngay bây giờ."),solutionRoles:[{text:"answers",role:"verb"},{text:"every afternoon",role:"time"}]},
 {...step("Please wait. The assistant ___ your ID right now.","Chọn cách diễn đạt việc đang xảy ra.",["checks","check","is checking"],2,["Checks thường dùng cho thói quen; ngữ cảnh này nhấn mạnh đang làm.","Check thiếu sự hòa hợp với chủ ngữ số ít.","Is checking diễn đạt việc đang diễn ra ở thời điểm nói."],"Right now và Please wait gợi tình huống đang tiếp diễn."),solutionRoles:[{text:"is",role:"auxiliary"},{text:"checking",role:"ing"}]}],
 subject_verb:[
 step("The list of orders is ready.","Từ nào quyết định is?",["orders","list","ready"],1,["Orders nằm trong cụm of orders, không phải trung tâm chủ ngữ.","List là danh từ trung tâm số ít của The list of orders.","Ready là tính từ làm bổ ngữ, không quyết định số của động từ."],"Tạm bỏ cụm of orders."),
 step("The quality of the products ___ important.","Chọn động từ hòa hợp ở hiện tại.",["is","are","be"],0,["Quality là danh từ trung tâm số ít/không đếm được, dùng is.","Products là danh từ trong cụm giới từ bổ nghĩa, không chi phối động từ.","Be chưa chia theo chủ ngữ, không đứng một mình làm vị ngữ hữu hạn ở đây."],"Xác định chủ ngữ chính trước khi nhìn danh từ gần chỗ trống.")],
 passive_voice:[
 step("The invoices are checked by the clerk.","Ai thực hiện việc kiểm tra?",["The invoices","Không có tác nhân","The clerk"],2,["Invoices là đối tượng chịu tác động.","Câu này nêu rõ tác nhân trong cụm by the clerk.","The clerk thực hiện hành động; invoices là chủ ngữ ngữ pháp."],"Phân biệt chủ ngữ và người thực hiện hành động."),
 step("The parcel ___ yesterday.","Chọn dạng đúng của arrive.",["was arrived","arrived","was arriving by the clerk"],1,["Arrive trong nghĩa này là nội động từ, không tạo bị động trực tiếp.","Arrived là quá khứ đơn chủ động: bưu kiện đã đến.","Arrive không nhận tác nhân bằng by the clerk theo cấu trúc bị động."],"Động từ này có cần một đối tượng chịu tác động không?")],
 conjunctions_prepositions:[
 step("because it rained / because of the rain","Điểm khác nhau chính là gì?",["Một mệnh đề và một cụm danh từ","Hai mốc thời gian khác nhau","Hai cấu trúc trái nghĩa"],0,["It rained là mệnh đề; the rain là cụm danh từ.","Cả hai có thể diễn đạt cùng nguyên nhân trong một ngữ cảnh.","Cả hai chỉ nguyên nhân, không phải đối lập."],"Tìm chủ ngữ và động từ chia thì."),
 step("The event was postponed ___ the heavy rain.","Chọn từ nối nguyên nhân.",["because","although","because of"],2,["Because trong mẫu này cần mệnh đề, không chỉ cụm danh từ.","Although diễn đạt tương phản và thường cần mệnh đề.","Because of nhận cụm danh từ the heavy rain."],"The heavy rain có phải mệnh đề đầy đủ không?")],
 gerund_infinitive:[
 step("She enjoys reading. / She plans to read.","Điều gì quyết định reading hay to read?",["Ngôi của chủ ngữ","Mẫu bổ ngữ của động từ chính","Dấu chấm cuối câu"],1,["Cả hai có chủ ngữ She; khác biệt nằm ở động từ chính.","Enjoy nhận V-ing, plan nhận to-infinitive trong hai mẫu này.","Dấu chấm không chi phối dạng bổ ngữ."],"So sánh enjoys và plans."),
 step("We decided ___ the meeting.","Chọn dạng bổ ngữ đúng.",["to postpone","postponing","postpone"],0,["Decide + to-infinitive là mẫu phù hợp.","Decide không nhận V-ing trực tiếp trong mẫu này.","Sau decided ở đây cần to + động từ nguyên mẫu."],"Nhớ cụm decide to do something.")],
 participles:[
 step("The speaker is interesting. The audience is interested.","Interesting mô tả ai/cái gì?",["Người đang cảm thấy hứng thú","Thì của hành động","Người gây hứng thú"],2,["Interested mô tả người cảm thấy hứng thú.","Hai từ ở đây là tính từ, không phải dấu hiệu đủ để xác định thì.","Interesting mô tả người gây hứng thú, không nhất thiết là vật."],"Ai tạo cảm xúc và ai trải nghiệm cảm xúc?"),
 step("The employees were ___ by the news.","Chọn từ diễn tả cảm xúc của nhân viên.",["exciting","excited","excitement"],1,["Exciting mô tả điều gây hứng thú.","Excited mô tả cảm xúc của employees.","Excitement là danh từ, không phù hợp với bổ ngữ này."],"Nhân viên là người cảm nhận tin tức.")],
 relative_clauses:[
 step("The clerk who works here is helpful.","Động từ chia thì của mệnh đề chính là gì?",["is","works","who"],0,["The clerk is helpful là mệnh đề chính; who works here bổ nghĩa cho clerk.","Works thuộc mệnh đề quan hệ.","Who là đại từ quan hệ, không phải động từ."],"Bỏ tạm who works here và đọc câu còn lại."),
 step("The engineer ___ designed the system will attend.","Chọn đại từ làm chủ ngữ của mệnh đề quan hệ.",["whose","whom","who"],2,["Whose diễn đạt sở hữu và cần danh từ theo sau trong mẫu này.","Whom là dạng tân ngữ trang trọng, không làm chủ ngữ của designed.","Who làm chủ ngữ của designed và quy chiếu đến engineer."],"Phần trước designed còn thiếu thành phần nào?")],
 conditionals:[
 step("If we had more time, we would check every invoice.","Had more time ở đây diễn đạt gì?",["Chắc chắn xảy ra trong quá khứ","Giả định xa thực tế ở hiện tại","Mệnh lệnh bắt buộc"],1,["Dạng quá khứ trong điều kiện loại 2 không nhất thiết chỉ thời gian quá khứ.","Câu giả định có thêm thời gian, kết quả là would check.","Would trong mẫu này nêu kết quả giả định, không ra lệnh."],"Quan sát if + quá khứ đơn và would + V."),
 step("If the invoice arrives today, we ___ it tomorrow.","Chọn kết quả dự kiến cho khả năng thực tế.",["will pay","would have paid","had paid"],0,["Will pay phù hợp điều kiện có thể xảy ra với kết quả tương lai.","Would have paid phù hợp kết quả giả định quá khứ trong mẫu loại 3.","Had paid là quá khứ hoàn thành, không phù hợp kết quả ngày mai."],"Today và tomorrow đặt hai vế ở hiện tại/tương lai.")],
 comparisons:[
 step("A is as fast as B.","Quan hệ tốc độ trong câu là gì?",["A nhanh hơn","B nhanh hơn","Hai đối tượng nhanh bằng nhau"],2,["Faster than mới biểu thị nhanh hơn.","Câu không cho biết B nhanh hơn A.","As fast as diễn đạt so sánh bằng."],"As + tính từ dạng cơ bản + as."),
 step("This printer is ___ than the old one.","Chọn dạng so sánh hơn của reliable.",["reliablest","more reliable","as reliable"],1,["Reliablest không phải dạng so sánh chuẩn của reliable.","More reliable than là cấu trúc so sánh hơn phù hợp.","As reliable cần as ở phía sau, không kết hợp với than như vậy."],"Reliable thường dùng more khi so sánh hơn.")],
 nouns_pronouns:[
 step("The documents are ready. They are on the desk.","They thay thế cho gì?",["The documents","The desk","ready"],0,["They quy chiếu đến documents số nhiều.","Desk là danh từ số ít và xuất hiện sau They.","Ready là tính từ, không phải đối tượng được thay thế."],"Tìm đối tượng số nhiều đã được nhắc trước đó."),
 step("This is our office. That office is ___.","Chọn đại từ sở hữu đứng độc lập.",["our","us","ours"],2,["Our là từ hạn định sở hữu, thường cần danh từ sau.","Us là đại từ tân ngữ.","Ours là đại từ sở hữu đứng độc lập thay cho our office."],"Sau is không có danh từ nào cần bổ nghĩa.")],
 adjectives_adverbs:[
 step("a careful driver / drives carefully","Carefully bổ nghĩa cho thành phần nào?",["driver","drives","Mạo từ a"],1,["Careful mới bổ nghĩa cho driver trong cụm thứ nhất.","Carefully diễn tả cách thực hiện hành động drives.","Mạo từ a không nằm trong cụm drives carefully."],"Hỏi: lái như thế nào?"),
 step("The instructions seem ___.","Chọn từ diễn tả đặc điểm của hướng dẫn.",["clear","clearly","clarity"],0,["Clear là tính từ làm bổ ngữ sau seem.","Clearly thường bổ nghĩa cách thực hiện hành động, không làm bổ ngữ mô tả instructions ở đây.","Clarity là danh từ, không phù hợp với ý nghĩa của mẫu này."],"Seem là động từ nối trong câu này.")],
 modals:[
 step("You must be careful.","Sau be là careful. Đây có phải câu bị động không?",["Có, vì xuất hiện be","Có, vì must","Không, careful là tính từ"],2,["Be có thể nối chủ ngữ với tính từ, không luôn tạo bị động.","Must không tự tạo câu bị động.","Đúng. Must + be + tính từ là mẫu này; bị động thường là be + V3."],"Xác định từ loại của careful."),
 step("The report must be ___ before noon.","Chọn dạng biểu thị báo cáo phải được nộp.",["submit","submitted","submitting"],1,["Sau be trong mẫu bị động cần V3, không dùng submit nguyên mẫu.","Submitted là V3; report chịu tác động, must be submitted.","Be submitting diễn đạt tiếp diễn chủ động, không phù hợp chủ ngữ report ở đây."],"Báo cáo thực hiện hay chịu hành động nộp?")],
 inversion:[
 step("Never have I seen it.","Thành phần nào đứng trước chủ ngữ I?",["have","seen","it"],0,["Have là trợ động từ được đảo lên trước I.","Seen vẫn là V3 đứng sau chủ ngữ.","It là tân ngữ của seen."],"Tìm trợ động từ trong hiện tại hoàn thành."),
 step("Rarely ___ such a problem.","Chọn trật tự đảo ngữ đúng, chủ ngữ we.",["we encounter","do we encounters","do we encounter"],2,["Rarely đứng đầu trong mẫu nhấn mạnh này cần đảo trợ động từ.","Sau do dùng encounter nguyên mẫu, không thêm -s.","Do đứng trước we; encounter giữ nguyên mẫu."],"Nếu hiện tại đơn không có trợ động từ, dùng do/does khi đảo.")],
 collocations:[
 step("meet a deadline / miss a deadline","Meet a deadline nghĩa là gì?",["Gia hạn thời hạn","Hoàn thành đúng hoặc trước hạn","Bỏ lỡ hạn"],1,["Extend a deadline mới là gia hạn.","Meet a deadline là hoàn thành công việc không muộn hơn hạn.","Miss a deadline diễn đạt bỏ lỡ hạn."],"Đọc cả cụm, không dịch meet thành gặp."),
 step("We need more time, so we asked to ___ the deadline.","Chọn cụm mang nghĩa gia hạn.",["extend","meet","miss"],0,["Extend the deadline nghĩa là kéo dài thời hạn.","Meet the deadline là đáp ứng thời hạn, không phải xin thêm thời gian.","Miss the deadline là bỏ lỡ hạn, không phải gia hạn."],"Need more time cho biết mục đích của yêu cầu.")],
 parallel_structure:[
 step("She enjoys reading, writing and speaking.","Ba thành phần có đặc điểm gì?",["Đều là động từ chia thì","Đều là danh từ chỉ người","Đều có dạng -ing và cùng chức năng"],2,["Enjoys là động từ chia thì; ba thành phần là bổ ngữ.","Các thành phần biểu thị hoạt động, không phải người.","Đúng. Ba dạng -ing có chức năng tương ứng sau enjoys."],"Xác định động từ chi phối cả danh sách."),
 step("The role involves planning, organizing and ___ events.","Chọn cấu trúc song hành.",["coordinate","coordinating","coordinated"],1,["Coordinate không đồng dạng với planning và organizing trong mẫu này.","Coordinating là dạng -ing, phù hợp cả cấu trúc danh sách và involves.","Coordinated là V-ed, không phù hợp dạng bổ ngữ ở đây."],"Nhìn cả ba hoạt động, không chỉ từ ngay trước chỗ trống.")]
};
export function getLessonTutorSteps(tagCode:string):readonly TutorStep[]{
 return Object.hasOwn(LESSON_TUTOR_STEPS,tagCode)?LESSON_TUTOR_STEPS[tagCode]:[];
}

/** Prerequisites are exact rule-title prefixes, rather than a topic's first module.
 * Summary targets refer to material explicitly taught in the recap.
 * These IDs remain stable when questions move to a different part. */
type TutorTarget={rule:string}|{group:"present"}|{summary:true};
export const TUTOR_PREREQUISITES:Record<string,readonly [TutorTarget,TutorTarget]>={
 word_form:[{rule:"Đứng trước Danh từ để bổ nghĩa"},{rule:"Đứng đầu câu trước dấu phẩy hoặc cuối câu hoàn chỉnh"}],
 tenses:[{group:"present"},{group:"present"}],
 subject_verb:[{rule:"Cụm giới từ chèn giữa"},{rule:"Cụm giới từ chèn giữa"}],
 passive_voice:[{rule:"Bị động các thì đơn"},{summary:true}],
 conjunctions_prepositions:[{rule:"Nhóm Nguyên nhân"},{rule:"Nhóm Nguyên nhân"}],
 gerund_infinitive:[{rule:"Nhóm động từ cân nhắc & trì hoãn"},{rule:"Nhóm động từ dự định, quyết định"}],
 participles:[{rule:"Quá khứ phân từ (V-ed) làm Tính từ"},{rule:"Quá khứ phân từ (V-ed) làm Tính từ"}],
 relative_clauses:[{rule:"Đại từ chỉ người: WHO vs WHOM"},{rule:"Đại từ chỉ người: WHO vs WHOM"}],
 conditionals:[{rule:"Loại 2: Trái ngược"},{rule:"Loại 1: Có thật"}],
 comparisons:[{rule:"So sánh bằng với AS"},{rule:"Tính từ ngắn vs Tính từ dài"}],
 nouns_pronouns:[{rule:"Tính từ sở hữu vs Đại từ sở hữu"},{rule:"Tính từ sở hữu vs Đại từ sở hữu"}],
 adjectives_adverbs:[{rule:"Hard (chăm chỉ"},{summary:true}],
 modals:[{rule:"Must và Have to"},{rule:"Must và Have to"}],
 inversion:[{rule:"Trạng từ bán phủ định"},{rule:"Trạng từ bán phủ định"}],
 collocations:[{rule:"Cụm với deadline"},{rule:"Cụm với deadline"}],
 parallel_structure:[{rule:"Chuỗi liệt kê đồng dạng"},{rule:"Chuỗi liệt kê đồng dạng"}],
};
const nounQuestion:TutorStep={...step("The firm approved a new budget.","Từ nào là danh từ trung tâm trong cụm a new budget?",["new","budget","approved"],1,["New là tính từ bổ nghĩa cho danh từ.","Budget là danh từ trung tâm; new bổ nghĩa cho budget.","Approved là động từ chính của câu, không nằm trong cụm danh từ a new budget."],"Tìm danh từ chỉ đối tượng được phê duyệt."),promptRoles:[{text:"a new budget",role:"noun"}],solutionRoles:[{text:"a",role:"determiner"},{text:"new",role:"adjective"},{text:"budget",role:"noun"}]};

/** G1–G2: one question for each remaining taught rule. Stable IDs and exact prerequisites. */
export const WORD_FORM_G1_G2=[
 {id:"tutor-adj-link",rule:"Đứng sau Động từ nối (Linking Verbs)",question:{...step("The hallway remains quiet.","Trong cụm remains quiet, từ nào mô tả trạng thái của hành lang?",["remains","hallway","quiet"],2,["Remains là động từ nối, nối chủ ngữ với trạng thái.","Hallway là danh từ chỉ hành lang, đối tượng được mô tả.","Quiet là tính từ làm bổ ngữ sau động từ nối remains, mô tả trạng thái của hallway."],"Tìm từ chỉ trạng thái yên tĩnh, không phải động từ nối."),promptRoles:[{text:"remains quiet",role:"fixedPhrase"}],solutionRoles:[{text:"hallway",role:"noun"},{text:"remains",role:"linkingVerb"},{text:"quiet",role:"adjective"}]}},
 {id:"tutor-adj-object",rule:"Cấu trúc: Make / Keep / Find + Tân ngữ + Tính từ",question:{...step("The new policy keeps customer records ___.","Chọn từ diễn đạt việc giữ hồ sơ khách hàng ở trạng thái an toàn.",["securely","secure","security"],1,["Securely là trạng từ mô tả cách thực hiện; ở đây cần mô tả trạng thái của records.","Secure là tính từ bổ nghĩa cho tân ngữ customer records. Keep + O + Adj: giữ cho đối tượng ở trạng thái nhất định.","Security là danh từ chỉ sự an toàn, không phải tính từ mô tả trạng thái của records trong mẫu này."],"Hỏi hồ sơ được giữ ở trạng thái nào."),solutionRoles:[{text:"keeps",role:"verb"},{text:"customer records",role:"object"},{text:"secure",role:"adjective"}]}},
 {id:"tutor-adv-aux",rule:"Đứng giữa Trợ động từ và Động từ chính",question:{...step("The technician has carefully inspected the device.","Trong cụm has carefully inspected, từ nào mô tả cách kiểm tra?",["has","carefully","inspected"],1,["Has là trợ động từ của hiện tại hoàn thành.","Carefully là trạng từ thể cách, bổ nghĩa cho inspected. Nó đứng giữa trợ động từ has và quá khứ phân từ inspected.","Inspected là quá khứ phân từ của động từ inspect, chỉ hành động kiểm tra."],"Tìm từ trả lời câu hỏi kiểm tra như thế nào."),promptRoles:[{text:"has carefully inspected",role:"fixedPhrase"}],solutionRoles:[{text:"has",role:"auxiliary"},{text:"carefully",role:"adverb"},{text:"inspected",role:"participle"}]}},
 {id:"tutor-adv-degree",rule:"Đứng trước Tính từ hoặc Trạng từ khác để nhấn mạnh",question:{...step("The updated guide is ___ useful.","Chọn từ diễn đạt cuốn hướng dẫn đặc biệt hữu ích.",["exceptional","exception","exceptionally"],2,["Exceptional là tính từ; trong mẫu này cần từ chỉ mức độ của useful.","Exception là danh từ, không bổ nghĩa chỉ mức độ cho useful.","Exceptionally là trạng từ chỉ mức độ, bổ nghĩa cho tính từ useful. Cụm exceptionally useful nghĩa là đặc biệt hữu ích."],"Useful đã là tính từ; hãy tìm dạng từ chỉ mức độ."),solutionRoles:[{text:"exceptionally",role:"adverb"},{text:"useful",role:"adjective"}]}}
] satisfies readonly {id:string;rule:string;question:TutorStep}[];


// G3/G4: authored exercises, independent of protected exam data.
export const WORD_FORM_G3_G4=[
 {id:"tutor-verb-main",rule:"Vị trí chuẩn của Động từ chính (Main Verb)",question:{...step("The assistant carefully checks the figures.","Trong cụm carefully checks, từ nào là động từ chính đã chia ở hiện tại?",["carefully","checks","figures"],1,["Carefully là trạng từ chỉ cách kiểm tra.","Checks là động từ chính mang dấu hiệu ngôi ba số ít; carefully bổ nghĩa cho checks.","Figures là danh từ trong tân ngữ the figures."],"Tìm từ chỉ hành động, không phải từ mô tả cách thực hiện."),promptRoles:[{text:"carefully checks",role:"fixedPhrase"}],solutionRoles:[{text:"carefully",role:"adverb"},{text:"checks",role:"verb"},{text:"the figures",role:"object"}]}},
 {id:"tutor-verb-suffix",rule:"Hậu tố Động từ thông dụng (-ize, -en, -ate, -ify)",question:{...step("We must ___ the instructions to make them easier to follow.","Chọn từ có nghĩa đơn giản hóa.",["simplification","simple","simplify"],2,["Simplification là danh từ, không làm động từ nguyên mẫu sau must.","Simple là tính từ, không làm động từ nguyên mẫu sau must.","Simplify là động từ nguyên mẫu sau must; hậu tố -ify gợi ý từ loại nhưng phải xét vị trí và nghĩa."],"Sau must cần động từ nguyên mẫu không to."),solutionRoles:[{text:"ify",role:"verbSuffix",within:"simplify"}]}},
 {id:"tutor-verb-family",rule:"Họ từ vựng (Word Families) kinh điển trong đề thi TOEIC",question:{...step("The supplier delivers the goods ___.","Chọn từ có nghĩa một cách đáng tin cậy.",["reliable","reliably","reliance"],1,["Reliable là tính từ.","Reliably là trạng từ thể cách bổ nghĩa cho delivers.","Reliance là danh từ chỉ sự phụ thuộc hoặc tin cậy."],"Xét chức năng bổ nghĩa cho hành động giao hàng."),solutionRoles:[{text:"delivers",role:"verb"},{text:"reliably",role:"adverb"}]}},
 {id:"tutor-trap-person",trap:0,question:{...step("The company interviewed three ___ for the position.","Chọn danh từ chỉ những người được phỏng vấn.",["applications","applicant","applicants"],2,["Applications là đơn hoặc hồ sơ, không phải người.","Applicant là số ít, không phù hợp với three.","Applicants là danh từ chỉ người xin việc ở số nhiều, phù hợp với three."],"Kiểm tra cả nghĩa chỉ người và số lượng."),solutionRoles:[{text:"three",role:"quantifier"},{text:"applicants",role:"noun"}]}},
 {id:"tutor-trap-ly",trap:1,question:{...step("The receptionist gave us a ___ welcome.","Chọn từ diễn đạt sự chào đón thân thiện.",["friend","friendly","friendship"],1,["Friend là danh từ chỉ người bạn.","Friendly là tính từ dù có đuôi -ly; bổ nghĩa cho danh từ welcome.","Friendship là danh từ chỉ tình bạn."],"Đừng coi mọi từ có đuôi -ly là trạng từ."),solutionRoles:[{text:"a",role:"determiner"},{text:"friendly",role:"adjective"},{text:"welcome",role:"noun"}]}},
 {id:"tutor-trap-dual",trap:2,question:{...step("Please duplicate the invoice.","Trong cụm duplicate the invoice, từ nào là động từ mệnh lệnh?",["the","invoice","duplicate"],2,["The là mạo từ.","Invoice là danh từ, trung tâm của tân ngữ.","Duplicate là động từ nguyên mẫu trong câu mệnh lệnh; từ này cũng có thể là tính từ trong a duplicate copy."],"Tìm từ chỉ hành động được yêu cầu."),promptRoles:[{text:"duplicate the invoice",role:"fixedPhrase"}],solutionRoles:[{text:"duplicate",role:"verb"},{text:"the invoice",role:"object"}]}}
] satisfies readonly ({id:string;rule:string;question:TutorStep}|{id:string;trap:number;question:TutorStep})[];


// Final transfer: same choice family, four different grammatical positions.
export const WORD_FORM_MIXED=[
 {id:"tutor-mixed-noun",question:{...step("After months of planning, the launch was a major ___.","Chọn từ phù hợp nhất.",["succeed","success","successful","successfully"],1,["Succeed là động từ, không làm trung tâm của cụm a major ___.","Success là danh từ, làm trung tâm của cụm a major success (một thành công lớn).","Successful là tính từ; cụm a major ___ còn thiếu danh từ trung tâm.","Successfully là trạng từ, không làm trung tâm cụm danh từ."],"Nhìn mạo từ a và tính từ major trước chỗ trống."),solutionRoles:[{text:"major",role:"adjective"},{text:"success",role:"noun"}]}},
 {id:"tutor-mixed-verb",question:{...step("With proper training, the new team can ___.","Chọn từ phù hợp nhất.",["succeed","success","successful","successfully"],0,["Succeed là động từ nguyên mẫu không to sau can, nghĩa là thành công.","Success là danh từ; sau can trong câu này cần động từ.","Successful là tính từ; không đứng trực tiếp sau can trong mẫu này.","Successfully là trạng từ; câu còn thiếu động từ chính."],"Xét cấu trúc đứng ngay sau can."),solutionRoles:[{text:"can",role:"modal"},{text:"succeed",role:"verb"}]}},
 {id:"tutor-mixed-adjective",question:{...step("The company ran a ___ advertising campaign.","Chọn từ phù hợp nhất.",["succeed","success","successful","successfully"],2,["Succeed là động từ, không phù hợp vị trí này.","Success là danh từ; ở đây cần tính từ mô tả campaign.","Successful là tính từ mô tả advertising campaign (chiến dịch quảng cáo thành công).","Successfully là trạng từ, không trực tiếp mô tả danh từ campaign."],"Tìm từ mô tả chiến dịch quảng cáo."),solutionRoles:[{text:"successful",role:"adjective"},{text:"advertising campaign",role:"noun"}]}},
 {id:"tutor-mixed-adverb",question:{...step("The engineer installed the software ___.","Chọn từ phù hợp nhất.",["succeed","success","successful","successfully"],3,["Succeed là động từ; câu đã có installed.","Success là danh từ, không chỉ cách cài đặt trong câu này.","Successful là tính từ; câu cần từ mô tả cách cài đặt.","Successfully là trạng từ thể cách bổ nghĩa cho installed: đã cài đặt thành công."],"Hỏi kỹ sư đã cài đặt phần mềm như thế nào."),solutionRoles:[{text:"installed",role:"verb"},{text:"successfully",role:"adverb"}]}}
] satisfies readonly {id:string;question:TutorStep}[];


export const PRESENT_SIMPLE_TUTORS=[
 {id:"tutor-present-simple-does",question:{...step("Does the manager ___ the orders every day?", "Chọn dạng động từ chính.",["reviews","review","reviewing"],1,["Reviews thêm -s; sau does phải dùng nguyên mẫu.","Review là nguyên mẫu không to. Does đã được chia theo chủ ngữ the manager.","Reviewing là dạng -ing, không phù hợp sau does."],"Sau does, động từ chính có thêm -s nữa không?"),solutionRoles:[{text:"Does",role:"auxiliary"},{text:"review",role:"verb"}]}},
 {id:"tutor-present-simple-be",question:{...step("The meeting rooms ___ available on Fridays.", "Chọn dạng của be phù hợp.",["is","am","are"],2,["Is đi với chủ ngữ ngôi ba số ít.","Am chỉ đi với I.","Are đi với chủ ngữ số nhiều the meeting rooms."],"Xác định chủ ngữ là số ít hay số nhiều."),solutionRoles:[{text:"The meeting rooms",role:"subject"},{text:"are",role:"linkingVerb"}]}}
] satisfies readonly {id:string;question:TutorStep}[];
export const TENSE_MATRIX_TUTORS=[
 {tense:"present_continuous",id:"tutor-tense-present_continuous",question:{...step("The technicians are ___ the server right now.","Chọn dạng động từ phù hợp.",["inspect","inspected","inspecting"],2,["Sau are trong mẫu tiếp diễn cần V-ing, không phải nguyên mẫu.","Inspected là V2/V3; câu mô tả hoạt động đang diễn ra.","Are + inspecting diễn đạt việc đang kiểm tra."],"Nhìn are và hành động đang thực hiện."),solutionRoles:[{text:"inspecting",role:"ing"}]}},
 {tense:"present_perfect",id:"tutor-tense-present_perfect",question:{...step("The supplier has ___ the replacement parts, so we can install them now.","Chọn dạng động từ phù hợp.",["sent","send","sending"],0,["Has + sent (V3) nêu việc gửi đã có kết quả hiện tại.","Send là nguyên mẫu, không dùng sau has trong mẫu này.","Sending là V-ing; cần V3 sau has."],"Sau has trong hiện tại hoàn thành cần dạng nào?"),solutionRoles:[{text:"sent",role:"participle"}]}},
 {tense:"present_perfect_continuous",id:"tutor-tense-present_perfect_continuous",question:{...step("The staff have been ___ customer requests for two hours.","Chọn dạng động từ phù hợp.",["process","processing","processed"],1,["Sau have been trong mẫu này cần V-ing.","Have been processing nhấn mạnh quá trình kéo dài tới hiện tại.","Processed là V3, không diễn tả quá trình chủ động ở đây."],"Cấu trúc have been + V-ing."),solutionRoles:[{text:"processing",role:"ing"}]}},
 {tense:"past_simple",id:"tutor-tense-past_simple",question:{...step("Did the receptionist ___ the reservation yesterday?","Chọn dạng động từ phù hợp.",["confirmed","confirming","confirm"],2,["Did đã mang dấu hiệu quá khứ, không chia quá khứ lần nữa.","Confirming là V-ing, không dùng trực tiếp sau did.","Did + confirm: động từ chính trở về nguyên mẫu."],"Sau did dùng nguyên mẫu."),solutionRoles:[{text:"confirm",role:"verb"}]}},
 {tense:"past_continuous",id:"tutor-tense-past_continuous",question:{...step("At 10 yesterday, the engineers were ___ the equipment.","Chọn dạng động từ phù hợp.",["testing","test","tested"],0,["Were testing đặt hoạt động kiểm tra tại mốc quá khứ.","Sau were trong mẫu chủ động tiếp diễn cần V-ing.","Tested là V2/V3, không phù hợp với nghĩa chủ động này."],"Chủ ngữ đang làm gì lúc 10 giờ hôm qua?"),solutionRoles:[{text:"testing",role:"ing"}]}},
 {tense:"past_perfect",id:"tutor-tense-past_perfect",question:{...step("When the manager arrived, the team had already ___ the meeting.","Chọn dạng động từ phù hợp.",["start","started","starting"],1,["Sau had trong mẫu hoàn thành cần V3.","Had started: cuộc họp đã bắt đầu trước khi quản lý đến.","Starting là V-ing, không dùng trực tiếp sau had."],"Việc nào xảy ra trước mốc quản lý đến?"),solutionRoles:[{text:"started",role:"participle"}]}},
 {tense:"past_perfect_continuous",id:"tutor-tense-past_perfect_continuous",question:{...step("The staff were tired because they had been ___ boxes all morning.","Chọn dạng động từ phù hợp.",["move","moved","moving"],2,["Sau had been trong mẫu này cần V-ing.","Moved là V2/V3, không diễn tả quá trình chủ động ở đây.","Had been moving nhấn mạnh quá trình trước mốc quá khứ."],"Nhìn cấu trúc had been và nguyên nhân mệt mỏi."),solutionRoles:[{text:"moving",role:"ing"}]}},
 {tense:"future_simple",id:"tutor-tense-future_simple",question:{...step("Don't worry. I will ___ you with the forms.","Chọn dạng động từ phù hợp.",["help","helps","helped"],0,["Will + help: lời đề nghị giúp đỡ.","Sau will không thêm -s.","Sau will dùng nguyên mẫu, không dùng V2."],"Sau will động từ giữ nguyên mẫu."),solutionRoles:[{text:"help",role:"verb"}]}},
 {tense:"near_future",id:"tutor-tense-near_future",question:{...step("We have already decided. We are going to ___ a new branch.","Chọn dạng động từ phù hợp.",["opening","open","opened"],1,["Sau going to trong mẫu dự định cần nguyên mẫu.","Are going to open diễn đạt dự định đã có.","Opened là V2/V3, không phù hợp sau going to."],"Quyết định đã có, dùng going to + V."),solutionRoles:[{text:"open",role:"verb"}]}},
 {tense:"future_continuous",id:"tutor-tense-future_continuous",question:{...step("At 3 tomorrow, the team will be ___ the new system.","Chọn dạng động từ phù hợp.",["test","tested","testing"],2,["Will be trong mẫu tiếp diễn cần V-ing.","Tested là V2/V3, không phù hợp với nghĩa chủ động.","Will be testing mô tả hoạt động tại mốc tương lai."],"Will be + V-ing."),solutionRoles:[{text:"testing",role:"ing"}]}},
 {tense:"future_perfect",id:"tutor-tense-future_perfect",question:{...step("By Friday, we will have ___ the report.","Chọn dạng động từ phù hợp.",["finished","finish","finishing"],0,["Will have finished nhìn lại việc hoàn tất tại mốc tương lai.","Sau will have trong mẫu này cần V3.","Finishing là V-ing; không dùng trực tiếp sau will have."],"Will have + V3."),solutionRoles:[{text:"finished",role:"participle"}]}},
 {tense:"future_perfect_continuous",id:"tutor-tense-future_perfect_continuous",question:{...step("By next month, she will have been ___ here for a year.","Chọn dạng động từ phù hợp.",["work","working","worked"],1,["Sau will have been trong mẫu tiếp diễn cần V-ing.","Will have been working nhấn mạnh thời gian làm việc tính đến tháng tới.","Worked là V2/V3, không phù hợp nghĩa chủ động này."],"Tính độ dài quá trình đến mốc tương lai."),solutionRoles:[{text:"working",role:"ing"}]}}
] satisfies readonly {tense:string;id:string;question:TutorStep}[];
// Each context question is anchored to a named lesson, never just a topic number.
export const TENSE_TRANSFER = [
 {part:0,after:"pres_perf_cont_vs_pres_perf-intro",id:"tutor-context-count",question:{
 ...step("The total is final. We ___ 80 orders so far today.","Báo cáo số đơn đã xử lý xong tính đến giờ.",["are processing","have processed","have been processing"],1,["Dạng này đặt người đọc giữa công việc, chưa xác nhận kết quả.","Tổng số đã chốt là kết quả đếm được đến hiện tại.","Dạng này nhấn vào quá trình, chưa xác nhận đã xong đủ số đơn."],"Người quản lý cần biết số đơn đã xong hay thời lượng?"),
 solutionRoles:[{text:"have",role:"auxiliary"},{text:"processed",role:"participle"}]}},
 {part:1,after:"past_cont_vs_past_simp-intro",id:"tutor-context-past",question:{
 ...step("The job was only half done. We ___ boxes when the alarm rang.","Chọn cách đặt người nghe vào giữa công việc lúc chuông reo.",["had packed","pack","were packing"],2,["Cách này nhìn lại phần đã hoàn tất trước đó.","Dạng này kể thói quen ở hiện tại, lệch mốc quá khứ.","Công việc còn dở khi chuông reo."],"Thử dừng câu chuyện đúng lúc có chuông."),
 solutionRoles:[{text:"were",role:"auxiliary"},{text:"packing",role:"ing"}]}},
 {part:2,after:"future_cont_vs_future_perf-intro",id:"tutor-context-future",question:{
 ...step("Tomorrow’s review runs from two to four. At three, we ___ the bids.","Muốn nói công việc đang diễn ra đúng lúc 3 giờ, chọn cách nào?",["will be reviewing","will have reviewed","were reviewing"],0,["Ba giờ nằm giữa buổi xét thầu dự kiến.","Nhìn lại kết quả đã xong không diễn đạt ý đang làm dở.","Đây là góc nhìn từ quá khứ, trong khi buổi xét thầu là ngày mai."],"Đặt 3 giờ lên khoảng từ 2 đến 4 giờ."),
 solutionRoles:[{text:"will",role:"modal"},{text:"be",role:"auxiliary"},{text:"reviewing",role:"ing"}]}},
 {part:3,after:"sequence-8",id:"tutor-context-clause",question:{
 ...step("We will unlock the doors once the inspector ___.","Dùng vế thời gian nhấn mạnh thanh tra đã đến rồi mới mở cửa.",["will arrive","has arrived","arrive"],1,["Trong vế đặt mốc này, không lặp trợ động từ chỉ tương lai của vế chính.","Hiện tại hoàn thành nhấn mạnh sự việc cần hoàn tất trước khi mở cửa.","Nếu dùng hiện tại đơn, cần chia theo chủ ngữ số ít."],"Vế nào đặt mốc và ai là chủ ngữ của vế ấy?"),
 solutionRoles:[{text:"has",role:"auxiliary"},{text:"arrived",role:"participle"}]}},
 {part:3,after:"sequence-5",id:"tutor-context-adapt",question:{
 ...step("The night shift still feels strange, but I am getting used to ___ after midnight.","Tôi đang dần thích nghi. Điền dạng phù hợp.",["work","worked","working"],2,["Nguyên mẫu hợp với mẫu kể thói quen đã qua. Câu này có getting.","Dạng quá khứ không đứng sau giới từ ở vị trí này.","Trong mẫu dần quen, giới từ nhận một hoạt động ở dạng V-ing."],"Có phải người nói chỉ kể về thói quen cũ?"),
 solutionRoles:[{text:"getting used to",role:"fixedPhrase"},{text:"working",role:"ing"}]}},
 {part:4,after:"trap-4",id:"tutor-context-deadline",question:{
 ...step("We need a volunteer. — I ___ the draft by noon.","Vừa nghe đề nghị, bạn nhận việc ngay và hứa gửi đúng hạn. Chọn cách nói trực tiếp nhất.",["will send","sent","have sent"],0,["Lời nhận ngay lúc nói có thể dùng will với hạn chót.","Dạng này kể một việc trong quá khứ.","Dạng này báo kết quả đã có, không nhận việc mới."],"Câu trả lời là một cam kết hay bản tổng kết?"),
 solutionRoles:[{text:"will",role:"modal"},{text:"send",role:"verb"}]}},
 {part:4,after:"trap-5",id:"tutor-context-duration",question:{
 ...step("The branch closed in 2020. It ___ for six years before that.","Kể tuần tự bằng dạng đơn về một thời kỳ đã hoàn toàn khép lại.",["has operated","operated","has been operating"],1,["Dạng này nhìn từ hiện tại, trong khi giai đoạn đã kết thúc.","Khoảng sáu năm nằm trọn trong quá khứ. For vẫn có thể dùng ở đây.","Quá trình này không kéo đến lúc nói hay vừa dừng."],"Sáu năm kết thúc ở mốc nào?"),
 solutionRoles:[{text:"operated",role:"verb"}]}}
] satisfies {part:number; after:string; id:string; question:TutorStep}[];

export function getModuleTutorEntries(tagCode:string,mod:LessonMicroModule){
 const targets=Object.hasOwn(TUTOR_PREREQUISITES,tagCode)?TUTOR_PREREQUISITES[tagCode]:undefined;
 const entries=getLessonTutorSteps(tagCode).flatMap((question,i)=>{
  const target=targets?.[i];
  if(!target)return [];
  const matches="rule" in target?mod.section?.rules.some(r=>r.title.startsWith(target.rule)):"group" in target?mod.tensesGroup===target.group:mod.kind==="summary_practice";
  return matches?[{id:"tutor-"+i,question}]:[];
 });
 if(tagCode==="word_form"&&mod.section?.rules.some(r=>r.title.startsWith("Sau Mạo từ")))entries.unshift({id:"tutor-noun",question:nounQuestion});
 if(tagCode==="word_form")for(const entry of WORD_FORM_G1_G2){if(mod.section?.rules.some(r=>r.title===entry.rule))entries.push({id:entry.id,question:entry.question});}
 if(tagCode==="word_form")for(const entry of WORD_FORM_G3_G4){if("rule" in entry?mod.section?.rules.some(r=>r.title===entry.rule):mod.kind==="summary_practice")entries.push({id:entry.id,question:entry.question});}
 if(tagCode==="word_form"&&mod.kind==="summary_practice")entries.push(...WORD_FORM_MIXED);
 if(tagCode==="tenses"&&mod.tensesGroup==="present")entries.push(...PRESENT_SIMPLE_TUTORS);
 if(tagCode==="tenses")entries.push(...TENSE_MATRIX_TUTORS.filter(e=>e.tense.startsWith(mod.tensesGroup+"_")||e.tense==="near_future"&&mod.tensesGroup==="future"));
 if(tagCode==="tenses")entries.push(...TENSE_TRANSFER.filter(e=>e.part===mod.index));
 return entries;
}

/** Stable screen IDs for contextual practice. Leave summary and tense ordering intact. */
export function getTutorRuleAnchor(tagCode:string,mod:LessonMicroModule,id:string):string|undefined{
 if(!mod.section)return;
 let prefix:string|undefined;
 if(id==="tutor-noun"&&tagCode==="word_form")prefix="Sau Mạo từ";
 else if(/^tutor-[01]$/.test(id)){
  const target=TUTOR_PREREQUISITES[tagCode]?.[Number(id.slice(6))];
  if(target&&"rule" in target)prefix=target.rule;
 }else if(tagCode==="word_form"){
  const spec=[...WORD_FORM_G1_G2,...WORD_FORM_G3_G4].find(e=>e.id===id);
  if(spec&&"rule" in spec)prefix=spec.rule;
 }
 if(!prefix)return;
 const i=mod.section.rules.findIndex(r=>r.title.startsWith(prefix!));
 return i<0?undefined:"rule-"+i;
}
/** Only explicitly authored scaffolding is visible before answering. */
export function getTutorPrompt(question:TutorStep){return {sentence:question.sentence,spans:/_{3,}/.test(question.sentence)?[]:resolveTutorSpans(question.sentence,question.promptRoles)};}
export function getTutorSolution(question:TutorStep):{sentence:string;spans:SemanticSpan[]}{
 const sentence=question.sentence.replace(/_{3,}/,()=>question.choices[question.correct].label);
 return {sentence,spans:resolveTutorSpans(sentence,question.solutionRoles)};
}
function resolveTutorSpans(sentence:string,roles:TutorStep["solutionRoles"]):SemanticSpan[]{
 const spans:SemanticSpan[]=[];let cursor=0;
 for(const item of roles??[]){
  const word=(c:string|undefined)=>!!c&&/[\p{L}\p{N}]/u.test(c);
  if(item.within&&item.role==="verbSuffix"){
   const at=sentence.indexOf(item.within,cursor);
   if(at>=0&&!word(sentence[at-1])&&!word(sentence[at+item.within.length])&&item.within.endsWith(item.text)){
    const start=at+item.within.length-item.text.length;
    spans.push({start,text:item.text,role:item.role});cursor=start+item.text.length;
   }
   continue;
  }
  let start=sentence.indexOf(item.text,cursor);
  while(start>=0&&((word(item.text[0])&&word(sentence[start-1]))||(word(item.text.at(-1))&&word(sentence[start+item.text.length]))))start=sentence.indexOf(item.text,start+1);
  if(start<0)continue;
  spans.push({...item,start});cursor=start+item.text.length;
 }
 return spans;
}

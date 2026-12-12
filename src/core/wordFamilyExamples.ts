import type {SemanticRole} from "./lessonSemanticRoles";

export const WORD_FAMILY_RULE="Họ từ vựng (Word Families) kinh điển trong đề thi TOEIC";
type FamilyRole=Extract<SemanticRole,"verb"|"noun"|"adjective"|"adverb">;
export type FamilyEntry={word:string;role:FamilyRole;meaning:string;sentence:string;translation:string;cue:string};
type Family={name:string;entries:readonly FamilyEntry[]};
const e=(word:string,role:FamilyRole,meaning:string,sentence:string,translation:string,cue:string):FamilyEntry=>({word,role,meaning,sentence,translation,cue});
const families:Record<string,Family>={
 "decide (v) -> decision (n) -> decisive (adj) -> decisively (adv)":{name:"decide",entries:[
 e("decide","verb","quyết định","We must decide today.","Chúng ta phải quyết định hôm nay.","Sau must cần động từ nguyên mẫu."),
 e("decision","noun","quyết định (danh từ)","We made a decision.","Chúng ta đã đưa ra một quyết định.","Sau a cần một cụm danh từ."),
 e("decisive","adjective","quyết đoán","She is a decisive manager.","Cô ấy là một quản lý quyết đoán.","Mô tả manager."),
 e("decisively","adverb","một cách dứt khoát","She acted decisively.","Cô ấy đã hành động dứt khoát.","Mô tả cách hành động.")
 ]},
 "compete (v) -> competition/competitor (n) -> competitive (adj) -> competitively (adv)":{name:"compete",entries:[
 e("compete","verb","cạnh tranh","We compete with other firms.","Chúng tôi cạnh tranh với các công ty khác.","Chỉ hành động của we."),
 e("competition","noun","sự cạnh tranh","Competition is intense.","Sự cạnh tranh rất gay gắt.","Làm chủ ngữ, chỉ sự cạnh tranh."),
 e("competitor","noun","đối thủ cạnh tranh","A competitor lowered its prices.","Một đối thủ cạnh tranh đã hạ giá.","Chỉ người hoặc doanh nghiệp cạnh tranh."),
 e("competitive","adjective","có tính cạnh tranh","We offer competitive prices.","Chúng tôi đưa ra mức giá cạnh tranh.","Mô tả prices."),
 e("competitively","adverb","một cách cạnh tranh","We price our products competitively.","Chúng tôi định giá sản phẩm ở mức cạnh tranh.","Mô tả cách định giá.")
 ]},
 "rely (v) -> reliance (n) -> reliable (adj) -> reliably (adv)":{name:"rely",entries:[
 e("rely","verb","dựa vào, tin cậy","We rely on this supplier.","Chúng tôi tin cậy nhà cung cấp này.","Chỉ hành động; rely on là dựa vào."),
 e("reliance","noun","sự phụ thuộc","Our reliance on imports is growing.","Sự phụ thuộc vào hàng nhập khẩu đang tăng.","Danh từ sau our."),
 e("reliable","adjective","đáng tin cậy","We need a reliable supplier.","Chúng tôi cần một nhà cung cấp đáng tin cậy.","Mô tả supplier."),
 e("reliably","adverb","một cách đáng tin cậy","The machine works reliably.","Máy hoạt động đáng tin cậy.","Mô tả cách hoạt động.")
 ]},
 "succeed (v) -> success (n) -> successful (adj) -> successfully (adv)":{name:"succeed",entries:[
 e("succeed","verb","thành công","You can succeed.","Bạn có thể thành công.","Sau can cần động từ nguyên mẫu."),
 e("success","noun","sự thành công","The event was a success.","Sự kiện đã thành công.","Danh từ trung tâm sau a."),
 e("successful","adjective","thành công","It was a successful event.","Đó là một sự kiện thành công.","Mô tả event."),
 e("successfully","adverb","một cách thành công","We finished successfully.","Chúng tôi đã hoàn thành thành công.","Mô tả cách hoàn thành.")
 ]}
};
export function getWordFamily(example:string):Family|undefined{return Object.hasOwn(families,example)?families[example]:undefined;}

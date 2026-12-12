import {DISCOVERY_TRANSFER,type TransferItem} from "./discovery-transfer";
import {DISCOVERY_REVIEW_ITEMS} from "./discovery-review-items";
import {EXTENDED_REVIEW_ITEMS} from "./discovery-review-extended";
import {type ReviewKey,type ReviewVariant} from "./adaptive-review";
export function getReviewItem(key:ReviewKey,variant:ReviewVariant):TransferItem{
 return variant===0?DISCOVERY_TRANSFER[key]:variant===1?DISCOVERY_REVIEW_ITEMS[key]:EXTENDED_REVIEW_ITEMS[key][variant-2];
}
export const REVIEW_HINTS:Record<ReviewKey,string>={
 tense:"Tìm dấu hiệu thói quen và xác định chủ ngữ trước khi chia động từ.",
 word:"Xác định chỗ trống làm chức năng gì, rồi mới chọn từ loại.",
 subject:"Gạch bỏ cụm of để tìm danh từ trung tâm của chủ ngữ.",
 conjunction:"Xét phần sau chỗ trống là mệnh đề hay cụm danh từ, rồi xét quan hệ ý nghĩa.",
 time:"Phân biệt hạn chót hoàn thành với thời điểm kết thúc một trạng thái kéo dài.",
 gerund:"Xét hành động cần nhớ để làm hay trải nghiệm đã làm mà người nói nhớ lại.",
 modal:"Phân biệt nghĩa vụ, cấm đoán và không bắt buộc.",
 comparison:"Xác định quan hệ bằng, hơn hay nhất; kiểm tra dạng tính từ.",
 conditional:"Tìm điều kiện và mốc thời gian của kết quả.",
 relative:"Tìm thành phần còn thiếu trong mệnh đề quan hệ: chủ ngữ, tân ngữ, sở hữu hay nơi chốn.",
 inversion:"Tìm trợ động từ thích hợp; đặt nó trước chủ ngữ và giữ đúng dạng động từ sau chủ ngữ.",
 collocation:"Xét tình huống kịp hạn, lỡ hạn hay gia hạn; chọn cụm có nghĩa tương ứng.",
 parallel:"Xác định thành phần các vế có cùng chức năng; kiểm tra dạng động từ và chủ ngữ.",
 pronoun:"Xác định có danh từ theo sau hay cần thay cả cụm danh từ sở hữu.",
 adjective:"Phân biệt hard (chăm chỉ, mạnh) và hardly (hầu như không).",
 "voice-simple":"Đưa đối tượng chịu tác động lên đầu; giữ thì và chọn be + V3.",
 "voice-aspect":"Giữ ý đang diễn ra hoặc đã hoàn tất khi chuyển sang bị động.",
 "voice-modal":"Giữ modal, xác định đối tượng chịu tác động và dùng be + V3.",
 "participle-active":"Xác định danh từ thực hiện hành động; rút gọn mệnh đề mà vẫn giữ nghĩa.",
 "participle-passive":"Xác định danh từ chịu tác động; giữ quá khứ phân từ trong cụm rút gọn."
};

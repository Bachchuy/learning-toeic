import type { StudyScene } from "@/components/ui/study-illustration";
import type { FactoryScene } from "@/components/ui/factory-illustration";

export type AssetGroup = "office"|"travel"|"hospitality"|"retail"|"logistics"|"services"|"technology";
export type DeckSource = "essential"|"part5"|"it";
export interface VocabAsset {
  word:string;meaning:string;scene:StudyScene|FactoryScene;label:string;group:AssetGroup;sources:readonly DeckSource[];kind:"studio"|"factory";
}
/** Manually matched to exact existing corpus rows. Original project vectors; no external image URLs. */
export const VOCAB_ASSETS: readonly VocabAsset[] = [
  {word:"train",meaning:"Tàu hỏa",scene:"train",label:"Tàu hỏa chở khách",group:"travel",sources:["essential"],kind:"studio"},
  {word:"hotel",meaning:"Khách sạn",scene:"hotel",label:"Tòa nhà khách sạn",group:"travel",sources:["essential"],kind:"studio"},
  {word:"contract",meaning:"Hợp đồng",scene:"contract",label:"Văn bản hợp đồng và chữ ký",group:"office",sources:["essential"],kind:"studio"},
  {word:"garment",meaning:"Quần áo",scene:"garment",label:"Áo sơ mi",group:"retail",sources:["essential"],kind:"studio"},
  {word:"stationery",meaning:"Đồ dùng văn phòng (giấy để viết và bao thư)",scene:"stationery",label:"Giấy, bút và phong bì",group:"office",sources:["essential"],kind:"studio"},
  {word:"beverage",meaning:"Đồ uống",scene:"beverage",label:"Cốc đồ uống",group:"hospitality",sources:["essential","part5"],kind:"studio"},
  {word:"museum",meaning:"Viện bảo tàng",scene:"museum",label:"Tòa nhà bảo tàng",group:"travel",sources:["essential"],kind:"studio"},
  {word:"hospital",meaning:"Bệnh viện",scene:"hospital",label:"Tòa nhà bệnh viện",group:"services",sources:["essential"],kind:"studio"},
  {word:"deadline",meaning:"Thời hạn chót",scene:"deadline",label:"Lịch có ngày cuối và đồng hồ",group:"office",sources:["essential"],kind:"factory"},
  {word:"ingredient",meaning:"Thành phần, nguyên liệu",scene:"ingredient",label:"Các nguyên liệu chuẩn bị cho một món ăn",group:"hospitality",sources:["essential"],kind:"factory"},
  {word:"lobby",meaning:"Hành lang, sảnh chờ",scene:"lobby",label:"Sảnh chờ có ghế và quầy tiếp tân",group:"hospitality",sources:["essential"],kind:"factory"},
  {word:"movie",meaning:"Phim, điện ảnh",scene:"movie",label:"Màn hình chiếu phim và hàng ghế",group:"services",sources:["essential"],kind:"factory"},
  {word:"conference",meaning:"Hội nghị",scene:"conference",label:"Diễn giả trước nhóm người dự hội nghị",group:"office",sources:["essential"],kind:"factory"},
  {word:"agenda",meaning:"Đề tài thảo luận, chương trình nghị sự",scene:"agenda",label:"Danh sách các mục trong chương trình họp",group:"office",sources:["essential"],kind:"factory"},
  {word:"courier",meaning:"Người đưa thư, người chuyển phát",scene:"courier",label:"Nhân viên chuyển phát mang bưu kiện",group:"logistics",sources:["essential"],kind:"factory"},
  {word:"delivery",meaning:"Sự giao hàng, sự phân phối",scene:"delivery",label:"Xe giao hàng và kiện hàng",group:"logistics",sources:["essential"],kind:"studio"},
  {word:"inventory",meaning:"‹sự/bản› kiểm kê hàng hóa",scene:"inventory",label:"Hàng trên kệ được đối chiếu với phiếu kiểm kê",group:"logistics",sources:["essential"],kind:"factory"},
  {word:"itinerary",meaning:"Lộ trình",scene:"itinerary",label:"Tuyến hành trình nối ba điểm dừng",group:"travel",sources:["essential"],kind:"factory"},
  {word:"shopping",meaning:"Mua sắm",scene:"shopping",label:"Xe đẩy mua sắm chứa hàng",group:"retail",sources:["essential"],kind:"factory"},
  {word:"checkout",meaning:"Thanh toán, quầy thanh toán (ở siêu thị, ks...)",scene:"checkout",label:"Khách thanh toán tại quầy thu ngân",group:"retail",sources:["essential"],kind:"factory"},
  {word:"merchandise",meaning:"Hàng hóa",scene:"merchandise",label:"Các loại hàng hóa trưng bày trên kệ",group:"retail",sources:["essential"],kind:"factory"},
  {word:"discount",meaning:"Sự giảm giá",scene:"discount",label:"Nhãn giá cũ được giảm thành giá mới",group:"retail",sources:["essential"],kind:"factory"},
  {word:"fare",meaning:"Tiền vé",scene:"fare",label:"Vé đi lại và tiền thanh toán",group:"travel",sources:["essential"],kind:"factory"},
  {word:"check-in",meaning:"Sự nhận phòng, quầy làm thủ tục",scene:"check-in",label:"Khách với hành lý tại quầy nhận phòng",group:"hospitality",sources:["essential"],kind:"factory"},
  {word:"reservation",meaning:"Sự dành trước, sự đặt chổ trước",scene:"reservation",label:"Lịch đặt chỗ có dấu xác nhận",group:"hospitality",sources:["essential"],kind:"factory"},
  {word:"signature",meaning:"Chữ ký, ký hiệu, dấu hiệu",scene:"signature",label:"Ví dụ chữ ký tay bằng bút",group:"office",sources:["essential"],kind:"factory"},
  {word:"barcode",meaning:"mã vạch",scene:"barcode",label:"Nhãn mã vạch trên sản phẩm",group:"retail",sources:["part5"],kind:"factory"},
  {word:"garment",meaning:"món quần áo, hàng may mặc",scene:"garment",label:"Áo sơ mi",group:"retail",sources:["part5"],kind:"studio"},
  {word:"port",meaning:"cảng",scene:"port",label:"Tàu hàng và cần cẩu tại cảng",group:"logistics",sources:["part5"],kind:"factory"},
  {word:"stack",meaning:"xếp chồng; chồng, đống",scene:"stack",label:"Các hộp xếp chồng lên nhau",group:"logistics",sources:["part5"],kind:"factory"},
  {word:"terminal",meaning:"nhà ga (sân bay), bến cuối",scene:"terminal",label:"Nhà ga có cửa lên máy bay",group:"travel",sources:["part5"],kind:"factory"},
  {word:"ingredient",meaning:"nguyên liệu, thành phần",scene:"ingredient",label:"Các nguyên liệu chuẩn bị cho một món ăn",group:"hospitality",sources:["part5"],kind:"factory"},
  {word:"compiler",meaning:"trình biên dịch (compiler): công cụ chuyển mã nguồn thành mã máy/bytecode có thể chạy được",scene:"compiler",label:"Sơ đồ mã nguồn qua trình biên dịch thành mã đích",group:"technology",sources:["it"],kind:"factory"},
  {word:"dashboard",meaning:"bảng điều khiển (dashboard): màn hình tổng hợp biểu đồ, số liệu theo dõi hệ thống",scene:"dashboard",label:"Bảng điều khiển gồm biểu đồ và số liệu tổng hợp",group:"technology",sources:["it"],kind:"factory"},
];
const normalize=(s:string)=>s.normalize("NFC").trim().toLowerCase();
const key=(word:string,meaning:string)=>JSON.stringify([normalize(word),normalize(meaning)]);
const bySense=new Map(VOCAB_ASSETS.map(asset=>[key(asset.word,asset.meaning),asset]));
export function resolveVocabScene(word:string,meaning:string):VocabAsset|undefined {
  return bySense.get(key(word,meaning));
}

import {VOCAB_ASSETS,type VocabAsset} from "./vocab-asset-catalog";
export type JourneyId="office"|"station"|"hotel";
export type GrammarForm="affirmative"|"negative";
export type JourneyStage="explore"|"grammar"|"recall"|"done";
export interface Hotspot {scene:string;x:number;y:number;clue:string}
export interface GrammarChunk {id:string;text:string;role:string}
interface Journey {
  id:JourneyId;title:string;description:string;hotspots:readonly Hotspot[];
  grammar:{tenseId:string;title:string;affirmative:readonly GrammarChunk[];negative:readonly GrammarChunk[];note:string};
}
const chunk=(id:string,text:string,role:string):GrammarChunk=>({id,text,role});
export const JOURNEYS:readonly Journey[]=[
  {id:"office",title:"Một ngày tại văn phòng",description:"Khám phá bàn làm việc và khu tiếp nhận hồ sơ.",hotspots:[
    {scene:"stationery",x:23,y:62,clue:"Giấy, bút và phong bì"},
    {scene:"contract",x:54,y:66,clue:"Văn bản có chữ ký"},
    {scene:"schedule",x:71,y:22,clue:"Bảng lịch làm việc"},
    {scene:"binder",x:84,y:62,clue:"Bìa còng trên kệ"}],
    grammar:{tenseId:"present_perfect",title:"Hiện tại hoàn thành",affirmative:[chunk("s","The delivery courier","Chủ ngữ"),chunk("aux","has","Trợ động từ"),chunk("time","just","Trạng từ"),chunk("v","dropped off","Quá khứ phân từ"),chunk("o","the package","Tân ngữ"),chunk("p","at the front desk.","Nơi chốn")],negative:[chunk("s","The delivery courier","Chủ ngữ"),chunk("aux","has","Trợ động từ"),chunk("not","not","Phủ định"),chunk("v","dropped off","Quá khứ phân từ"),chunk("o","the package","Tân ngữ"),chunk("p","at the front desk.","Nơi chốn")],note:"Đặt not sau has. Ở ví dụ phủ định này bỏ just để tạo câu phủ định trung tính; động từ dropped off vẫn ở dạng quá khứ phân từ."}},
  {id:"station",title:"Chuyến tàu buổi sáng",description:"Khám phá sân ga, vé và hành trình.",hotspots:[
    {scene:"train",x:29,y:43,clue:"Tàu đang đỗ bên sân ga"},
    {scene:"terminal",x:75,y:25,clue:"Tòa nhà ga"},
    {scene:"fare",x:24,y:82,clue:"Tiền vé tại quầy"},
    {scene:"itinerary",x:75,y:79,clue:"Bản đồ lộ trình"}],
    grammar:{tenseId:"present_simple",title:"Hiện tại đơn",affirmative:[chunk("s","The express train to Chicago","Chủ ngữ"),chunk("v","departs","Động từ"),chunk("p","at 8:30 AM","Thời điểm"),chunk("t","tomorrow.","Thời gian")],negative:[chunk("s","The express train to Chicago","Chủ ngữ"),chunk("aux","does","Trợ động từ"),chunk("not","not","Phủ định"),chunk("v","depart","Nguyên mẫu"),chunk("p","at 8:30 AM","Thời điểm"),chunk("t","tomorrow.","Thời gian")],note:"Thêm does not và đưa departs về depart. Hiện tại đơn có thể diễn đạt lịch trình đã ấn định."}},
  {id:"hotel",title:"Đến khách sạn",description:"Khám phá sảnh chờ, quầy tiếp tân và đồ uống.",hotspots:[
    {scene:"lobby",x:22,y:63,clue:"Ghế chờ trong sảnh"},
    {scene:"check-in",x:75,y:62,clue:"Khách mang hành lý tới quầy nhận phòng"},
    {scene:"reservation",x:77,y:27,clue:"Lịch xác nhận đặt chỗ"},
    {scene:"beverage",x:44,y:79,clue:"Cốc đồ uống trên bàn"}],
    grammar:{tenseId:"present_continuous",title:"Hiện tại tiếp diễn",affirmative:[chunk("s","We","Chủ ngữ"),chunk("aux","are","Trợ động từ"),chunk("v","having dinner","V-ing"),chunk("p","with our college friends","Cụm giới từ"),chunk("place","at an Italian restaurant","Nơi chốn"),chunk("t","tonight.","Thời gian")],negative:[chunk("s","We","Chủ ngữ"),chunk("aux","are","Trợ động từ"),chunk("not","not","Phủ định"),chunk("v","having dinner","V-ing"),chunk("p","with our college friends","Cụm giới từ"),chunk("place","at an Italian restaurant","Nơi chốn"),chunk("t","tonight.","Thời gian")],note:"Thêm not sau are, giữ having. Câu gốc diễn đạt kế hoạch đã chuẩn bị cho tối nay."}}
];
export function sceneAsset(scene:string):VocabAsset|undefined {return VOCAB_ASSETS.find(a=>a.scene===scene);}
export function getJourney(id:JourneyId):Journey{return JOURNEYS.find(j=>j.id===id)??JOURNEYS[0];}
export function sentence(chunks:readonly GrammarChunk[]):string{return chunks.map(c=>c.text).join(" ");}
export function assemblyCorrect(expected:readonly GrammarChunk[],ids:readonly string[]):boolean {
  return ids.length===expected.length&&expected.every((c,i)=>c.id===ids[i]);
}
/** Deterministic bank: no answer-order leak from the presentation order. */
export function chunkBank(chunks:readonly GrammarChunk[]):GrammarChunk[]{
  return [...chunks].sort((a,b)=>a.text.localeCompare(b.text,"en"));
}

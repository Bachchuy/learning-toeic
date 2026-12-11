import { VOCAB_ASSETS, type VocabAsset, type AssetGroup } from "./vocab-asset-catalog";

export type VisualMode = "matching" | "explorer" | "recall" | "comparison";
export type VisualScope = "all" | AssetGroup;
export const VISUAL_GROUPS: readonly {id:VisualScope;label:string}[]=[
  {id:"all",label:"Tất cả"},{id:"office",label:"Công sở & tài chính"},
  {id:"travel",label:"Du lịch & giao thông"},{id:"hospitality",label:"Khách sạn & ẩm thực"},
  {id:"retail",label:"Mua sắm"},{id:"logistics",label:"Kho vận"},
  {id:"services",label:"Dịch vụ"},{id:"technology",label:"Công nghệ"},
];
export const VISUAL_MODES: readonly {id:VisualMode;title:string;description:string}[]=[
  {id:"matching",title:"Ghép từ với hình",description:"Chọn hình minh họa phù hợp với từ."},
  {id:"explorer",title:"Khám phá bối cảnh",description:"Mở từng hình để học từ theo chủ đề."},
  {id:"recall",title:"Nhìn hình nhớ từ",description:"Tự gõ từ tiếng Anh trước khi xem nghĩa."},
  {id:"comparison",title:"Phân biệt khái niệm",description:"Đặt những cặp dễ nhầm cạnh nhau."},
];
/** A scene may represent multiple reviewed dictionary rows. Count it once per session. */
export function visualPool(scope:VisualScope,includeIT:boolean):VocabAsset[]{
  const rows=VOCAB_ASSETS.filter(a=>(includeIT||a.sources.some(s=>s!=="it"))&&(scope==="all"||a.group===scope));
  const unique:VocabAsset[]=[];
  const seenScenes=new Set<string>(),seenWords=new Set<string>();
  for(const a of rows){
    const word=a.word.toLowerCase();
    if(seenScenes.has(a.scene)||seenWords.has(word))continue;
    unique.push(a);seenScenes.add(a.scene);seenWords.add(word);
  }
  return unique;
}
function shuffle<T>(items:readonly T[],random:()=>number):T[]{
  const result=[...items];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
export interface VisualQuestion { target:VocabAsset; choices:VocabAsset[] }
/** Only existing study illustrations, no official assessment questions or scoring. */
export function createVisualRound(pool:readonly VocabAsset[],random:()=>number=Math.random):VisualQuestion[]{
  return shuffle(pool,random).slice(0,8).map(target=>{
    const other=pool.filter(a=>a.scene!==target.scene&&a.word.toLowerCase()!==target.word.toLowerCase());
    return {target,choices:shuffle([target,...shuffle(other,random).slice(0,3)],random)};
  });
}
export function recallMatches(input:string,word:string):boolean{
  const normalize=(s:string)=>s.normalize("NFC").trim().toLowerCase().replace(/[\u2010-\u2015]/g,"-").replace(/\s+/g," ");
  return normalize(input)===normalize(word);
}
const pairs:readonly {id:string;scenes:readonly [string,string];distinction:string}[]=[
  {id:"payable-receivable",scenes:["accounts-payable","accounts-receivable"],distinction:"Nhìn hướng khoản tiền còn phải thanh toán: đi ra khỏi công ty hoặc đi vào công ty."},
  {id:"surplus-deficit",scenes:["surplus","deficit"],distinction:"So sánh thu và chi: thu lớn hơn chi hoặc chi lớn hơn thu."},
  {id:"wage-salary",scenes:["wage","salary"],distinction:"Hình minh họa đối chiếu tiền công theo giờ và tiền lương theo tháng; cách trả thực tế có thể khác."},
  {id:"checkin-reservation",scenes:["check-in","reservation"],distinction:"Một bên là thủ tục nhận phòng, bên kia là đặt chỗ trước."},
  {id:"discount-refund",scenes:["discount","refund"],distinction:"Giảm số tiền phải trả hoặc trả lại tiền đã thanh toán."},
  {id:"conference-video",scenes:["conference-call","videoconference"],distinction:"Cuộc gọi nhiều người hoặc cuộc họp có hình ảnh."},
  {id:"forklift-pallet",scenes:["forklift","pallet"],distinction:"Xe nâng di chuyển hàng; tấm kê là bề mặt đỡ hàng."},
];
export function visualPairs(pool:readonly VocabAsset[]){
  return pairs.flatMap(p=>{
    const left=pool.find(a=>a.scene===p.scenes[0]),right=pool.find(a=>a.scene===p.scenes[1]);
    return left&&right?[{id:p.id,left,right,distinction:p.distinction}]:[];
  });
}

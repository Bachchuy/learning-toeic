"use server";
import {getOptionalUser} from "@/shared/auth";
import {parseIntactProgress,hasStudyProgress,type LearnProgressStore} from "./learn-progress-schema";
export type CloudProgress={snapshot:LearnProgressStore;revision:number;updatedAt:string};
type Result={ok:true;cloud:CloudProgress|null}|{ok:false;error:string;conflict?:boolean};
const unavailable="Không thể kết nối kho tiến độ. Dữ liệu trên thiết bị vẫn được giữ.";
function cloudRow(row:{snapshot:unknown;revision:number;updated_at:string}):CloudProgress{
 const snapshot=parseIntactProgress(JSON.stringify(row.snapshot));
 if(!snapshot||!Number.isSafeInteger(row.revision)||row.revision<1)throw new Error("Invalid cloud snapshot");
 return {snapshot,revision:row.revision,updatedAt:row.updated_at};
}
export async function readCloudProgress(expectedUser:string):Promise<Result>{
 try{
  const {user,supabase}=await getOptionalUser();
  if(!user||user.id!==expectedUser)return {ok:false,error:"Phiên đăng nhập đã thay đổi."};
  const {data,error}=await supabase.from("learn_progress_snapshots").select("snapshot,revision,updated_at").eq("id",user.id).maybeSingle();
  if(error)return {ok:false,error:unavailable};
  return {ok:true,cloud:data?cloudRow(data):null};
 }catch{return {ok:false,error:unavailable};}
}
export async function saveCloudProgress(expectedUser:string,raw:string,expectedRevision:number):Promise<Result>{
 try{
  const {user,supabase}=await getOptionalUser();
  if(!user||user.id!==expectedUser)return {ok:false,error:"Phiên đăng nhập đã thay đổi."};
  if(typeof raw!=="string"||Buffer.byteLength(raw,"utf8")>500000||!Number.isSafeInteger(expectedRevision)||expectedRevision<0)return {ok:false,error:"Dữ liệu tiến độ không hợp lệ hoặc quá lớn."};
  const snapshot=parseIntactProgress(raw);
  if(!snapshot||!hasStudyProgress(snapshot))return {ok:false,error:"Không thể tải bản tiến độ trống hoặc không hợp lệ lên máy chủ."};
  const query=expectedRevision===0?supabase.from("learn_progress_snapshots").insert({id:user.id,snapshot}):supabase.from("learn_progress_snapshots").update({snapshot}).eq("id",user.id).eq("revision",expectedRevision);
  const {data,error}=await query.select("snapshot,revision,updated_at").maybeSingle();
  if(error&&error.code!=="23505")return {ok:false,error:unavailable};
  if(!data)return {ok:false,conflict:true,error:"Bản trên máy chủ đã thay đổi. Kiểm tra lại trước khi đồng bộ."};
  return {ok:true,cloud:cloudRow(data)};
 }catch{return {ok:false,error:unavailable};}
}

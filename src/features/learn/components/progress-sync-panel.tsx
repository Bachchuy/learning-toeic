"use client";
import {useState} from "react";
import {useLearnProgressScope,readScopedProgress,replaceScopedProgress} from "../lib/learn-progress-storage";
import type {CloudProgress} from "../lib/progress-sync-actions";
type Result={ok:true;cloud:CloudProgress|null}|{ok:false;error:string;conflict?:boolean};
export function ProgressSyncPanel(){
 const scope=useLearnProgressScope();
 const userId=scope.includes(":user:")?scope.split(":user:")[1]:null;
 const [cloud,setCloud]=useState<CloudProgress|null>(null);
 const [local,setLocal]=useState<string|null>(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const [choice,setChoice]=useState<"upload"|"download"|null>(null);
 if(!userId)return null;
 const btn="min-h-11 rounded-lg border border-border-input bg-white px-3 py-2 text-sm font-semibold text-primary disabled:opacity-50";
 async function request(payload:object):Promise<Result>{
  try{const res=await fetch("/api/learn-progress",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...payload,userId})});if(!res.ok)throw Error();return await res.json() as Result;}
  catch{return {ok:false,error:"Không kết nối được máy chủ. Tiến độ cục bộ vẫn được giữ."};}
 }
 async function inspect(){
  setBusy(true);setChoice(null);setLocal(null);setMessage("");
  const result=await request({action:"read"});
  if(result.ok){setCloud(result.cloud);setLocal(JSON.stringify(readScopedProgress(scope)));setMessage(result.cloud?"Đã kiểm tra bản lưu trên máy chủ.":"Chưa có bản lưu trên máy chủ.");}
  else setMessage(result.error);
  setBusy(false);
 }
 async function confirm(){
  if(!choice||local===null||busy)return;
  if(JSON.stringify(readScopedProgress(scope))!==local){setMessage("Tiến độ trên thiết bị đã thay đổi. Kiểm tra lại trước khi tiếp tục.");setLocal(null);setChoice(null);return;}
  setBusy(true);
  if(choice==="download"){
   if(cloud&&replaceScopedProgress(scope,local,cloud.snapshot)){setMessage("Đã khôi phục bản đã kiểm tra từ máy chủ.");setLocal(JSON.stringify(cloud.snapshot));}
   else{setMessage("Không thể thay thế bản cục bộ. Dữ liệu vẫn được giữ.");setLocal(null);}
  }else{
   const result=await request({action:"save",raw:local,revision:cloud?.revision??0});
   if(result.ok){setCloud(result.cloud);setMessage("Đã lưu bản tiến độ lên máy chủ. Nếu vừa học thêm, hãy kiểm tra lại để lưu phần mới.");setLocal(null);}
   else{setMessage(result.error);if(result.conflict)setLocal(null);}
  }
  setChoice(null);setBusy(false);
 }
 return <details data-progress-sync className="rounded-xl border border-border-default bg-white px-3">
  <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">Sao lưu và đồng bộ tiến độ</summary>
  <div className="space-y-3 pb-3">
   <p className="text-sm text-text-secondary">Đồng bộ theo yêu cầu. Không tự động hợp nhất hoặc ghi đè giữa các thiết bị.</p>
   <button type="button" className={btn} disabled={busy} onClick={inspect}>Kiểm tra bản lưu</button>
   {message&&<p role="status" className="text-sm">{message}</p>}
   {local!==null&&<><p className="text-sm">{cloud?"Bản máy chủ: phiên bản "+cloud.revision+" · "+new Date(cloud.updatedAt).toLocaleString("vi-VN"):"Chưa sao lưu."}</p><div className="flex flex-wrap gap-2"><button className={btn} disabled={busy} type="button" onClick={()=>setChoice("upload")}>Lưu bản trên thiết bị lên máy chủ</button>{cloud&&<button className={btn} disabled={busy} type="button" onClick={()=>setChoice("download")}>Khôi phục bản máy chủ về thiết bị</button>}</div></>}
   {choice&&<div className="space-y-2 rounded-lg border border-border-input p-3"><p className="text-sm">{choice==="upload"?(cloud?"Thay thế toàn bộ bản lưu máy chủ bằng bản trên thiết bị?":"Tạo bản lưu từ tiến độ hiện tại?"):"Thay thế toàn bộ tiến độ cục bộ bằng bản máy chủ đã kiểm tra?"} Hai bản không được hợp nhất.</p><div className="flex flex-wrap gap-2"><button type="button" className={btn} disabled={busy} onClick={confirm}>Xác nhận {choice==="upload"?"lưu":"khôi phục"}</button><button type="button" className={btn} disabled={busy} onClick={()=>setChoice(null)}>Hủy</button></div></div>}
  </div>
 </details>;
}

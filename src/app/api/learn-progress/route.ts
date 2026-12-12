import {NextResponse} from "next/server";
import {readCloudProgress,saveCloudProgress} from "@/features/learn/lib/progress-sync-actions";
export const dynamic="force-dynamic";
const respond=(data:unknown)=>NextResponse.json(data,{headers:{"Cache-Control":"no-store"}});
export async function POST(request:Request){
 if(!request.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:415});
 try{
  const body=await request.text();
  if(body.length>550000)return new Response(null,{status:413});
  const value=JSON.parse(body);
  if(typeof value?.userId!=="string")return new Response(null,{status:400});
  if(value.action==="read")return respond(await readCloudProgress(value.userId));
  if(value.action==="save"&&typeof value.raw==="string"&&typeof value.revision==="number")return respond(await saveCloudProgress(value.userId,value.raw,value.revision));
  return new Response(null,{status:400});
 }catch{return new Response(null,{status:400});}
}

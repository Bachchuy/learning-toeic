"use server";
import {getOptionalUser} from "@/shared/auth";
import {CONTEXT_PASSAGES} from "@/data/contextual-reading";
import {gradeReading,type ReadingResult} from "@/core/contextual-reading";
export async function gradeContextualReadingAction(passageId:string,questionId:string,choice:string):Promise<ReadingResult>{
 if([passageId,questionId,choice].some(x=>typeof x!=="string"||!x||x.length>150))return {ok:false,error:"Lựa chọn không hợp lệ."};
 const {user}=await getOptionalUser();
 if(!user)return {ok:false,error:"Vui lòng đăng nhập lại."};
 const passage=CONTEXT_PASSAGES.find(p=>p.id===passageId);
 const feedback=passage&&gradeReading(passage,questionId,choice);
 return feedback?{ok:true,feedback}:{ok:false,error:"Câu hỏi hoặc lựa chọn không hợp lệ."};
}

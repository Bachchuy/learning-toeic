"use server";
import {getOptionalUser} from "@/shared/auth";
import {CONTRAST_GROUPS} from "@/data/confusable-words";
import {gradeContrast,type ContrastResult} from "@/core/confusable-words";
export async function gradeConfusableAction(groupId:string,id:string,choice:string):Promise<ContrastResult>{
 if([groupId,id,choice].some(x=>typeof x!=="string"||x.length>100||!x))return {ok:false,error:"Lựa chọn không hợp lệ."};
 const {user}=await getOptionalUser();
 if(!user)return {ok:false,error:"Vui lòng đăng nhập lại."};
 const group=CONTRAST_GROUPS.find(g=>g.id===groupId);
 const feedback=group&&gradeContrast(group,id,choice);
 return feedback?{ok:true,feedback}:{ok:false,error:"Câu hỏi hoặc lựa chọn không hợp lệ."};
}

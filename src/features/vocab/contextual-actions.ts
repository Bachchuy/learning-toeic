"use server";
import {cookies} from "next/headers";
import {getOptionalUser} from "@/shared/auth";
import {getCuratedDeckById} from "@/data/curated-decks";
import {IT_REVIEW_COOKIE,includesItVocab} from "@/core/review-scope";
import {makeCloze,gradeCloze,type ClozeResult} from "@/core/contextual-cloze";

export async function gradeContextualAction(deckId:string,id:number,answer:string):Promise<ClozeResult>{
 if(typeof deckId!=="string"||!Number.isSafeInteger(id)||id<0||typeof answer!=="string"||answer.length>150)return {ok:false,error:"Câu trả lời không hợp lệ."};
 const {user}=await getOptionalUser();
 if(!user)return {ok:false,error:"Vui lòng đăng nhập lại."};
 if(deckId==="it-vocab"&&!includesItVocab((await cookies()).get(IT_REVIEW_COOKIE)?.value))return {ok:false,error:"Bộ từ không thuộc phạm vi học hiện tại."};
 const row=getCuratedDeckById(deckId)?.items[id];
 const item=row&&makeCloze(row,id);
 if(!item)return {ok:false,error:"Câu này không còn khả dụng. Hãy tải lại bài."};
 return {ok:true,feedback:gradeCloze(item,answer)};
}

import {cookies} from "next/headers";
import {requireUser} from "@/shared/auth";
import {IT_REVIEW_COOKIE,includesItVocab} from "@/core/review-scope";
import {VisualLearningStudio} from "@/features/vocab/components/visual-learning-studio";

export const dynamic="force-dynamic";
export const metadata={title:"Học từ vựng bằng hình",description:"Khám phá và luyện từ vựng qua tranh minh họa."};
export default async function VisualPage(){
  await requireUser({redirectTo:"/vocab/visual"});
  return <VisualLearningStudio includeIT={includesItVocab((await cookies()).get(IT_REVIEW_COOKIE)?.value)}/>;
}

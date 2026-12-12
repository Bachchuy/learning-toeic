import {requireUser} from "@/shared/auth";
import {getGrammarLessonByCode} from "@/core/grammarLessons";
import {GrammarPlayground} from "@/features/learn/components/grammar-playground";
export const dynamic="force-dynamic";
export const metadata={title:"Grammar Playground — Ngữ pháp tương tác"};
export default async function PlaygroundPage(){
 await requireUser({redirectTo:"/learn/playground"});
 const tenses=getGrammarLessonByCode("tenses")?.tensesDetail?.tenses??[];
 return <GrammarPlayground tenses={tenses}/>;
}

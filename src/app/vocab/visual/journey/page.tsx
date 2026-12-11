import {requireUser} from "@/shared/auth";
import {VisualJourney} from "@/features/vocab/components/visual-journey";
export const dynamic="force-dynamic";
export const metadata={title:"Hành trình học bằng hình",description:"Khám phá bối cảnh, ghép câu và nhớ từ qua tranh."};
export default async function JourneyPage(){
  await requireUser({redirectTo:"/vocab/visual/journey"});
  return <VisualJourney/>;
}

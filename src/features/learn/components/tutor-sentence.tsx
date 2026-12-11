import {getTutorPrompt,getTutorSolution,type TutorStep} from "../lib/lesson-tutor";
import {HighlightedExample,SemanticLegend} from "./lesson-highlights-context";

/** Guided recognition may show authored visual cues; independent items stay unmarked. */
export function TutorSentence({question,showSolution}:{question:TutorStep;showSolution:boolean}){
 const display=showSolution?getTutorSolution(question):getTutorPrompt(question);
 return <div data-tutor-sentence className="space-y-2">
  <p lang="en" className="break-words text-lg font-semibold leading-relaxed">{display.spans.length?<HighlightedExample text={display.sentence} semanticSpans={display.spans}/>:display.sentence}</p>
  {showSolution&&display.spans.length>0?<SemanticLegend text={display.sentence} semanticSpans={display.spans}/>:null}
 </div>;
}

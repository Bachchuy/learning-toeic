import type { SemanticRole } from "./lessonSemanticRoles";

// Formula notation only. Keep prose, operators and unrecognised terms intact.
// Long teaching units precede their constituent words; never apply this to free text.
const groups: readonly [SemanticRole, string][] = [
  ["verbSuffix", String.raw`-ize|-ise|-en|-ate|-ify`],
  ["modal", String.raw`(?:would\s*/\s*could|should|must|could|would|may|might|can) have|don't have to|needn't|must not|have/has to|can't|would rather|will/can|may\s*/\s*might\s*/\s*could|modal|should|must|could|would|may|might|can|will`],
  ["fixedPhrase", String.raw`(?:be|get|is|are|am|was|were) used to|used to|look forward to|be committed to|be dedicated to|prior to|there is no point in|it's no use|it's not worth|have difficulty|spend time|in compliance with|on behalf of|in accordance with|call off|put off|carry out|set up|turn down|meet the deadline|satisfy demand|conduct a survey|address concerns|conveniently located|highly qualified|readily available|strictly prohibited|remember to do|remember doing|regret to inform/say|regret doing|stop to do|stop doing|try to do|try doing|by \+ oneself|on one's own`],
  ["connector", String.raw`not only|but also|even though|now that|provided that|as long as|in case|as well as|together with|along with|under no circumstances|only after|only when|only by|although|though|because(?! of)|since|while|unless|either|neither|both|and|nor|or|if|that`],
  ["preposition", String.raw`because of|due to|owing to|in spite of|despite|during|until|preposition|giới từ|by|for|to/for|to|on|in|with|at`],
  ["relative", String.raw`who/which|who|whom|whose|which`],
  ["quantifier", String.raw`a great amount of|a great deal of|a number of|the number of|a little|a few|either of|neither of|each|every|many|several|much|little|few`],
  ["possessive", String.raw`tính từ sở hữu|my|your|our|their|his|her|company's`],
  ["pronoun", String.raw`đại từ sở hữu|oneself|anyone|everyone|somebody|nobody`],
  ["determiner", String.raw`a/an/the/many/several|a/an/the|a/an`],
  ["subject", String.raw`S[12]?|chủ ngữ`],
  ["object", String.raw`\(O\)|Object|Something|O|tân ngữ`],
  ["noun", String.raw`plural countable noun|uncountable noun|noun|N|danh từ|information|equipment|luggage|baggage|advice|furniture|merchandise|machinery`],
  ["comparison", String.raw`adj-er|adj-est|-ier|-iest|so sánh hơn|more|most|as|than|twice|three times|four times`],
  ["adjective", String.raw`\(Adj\)|ADJECTIVE|Adj|successful`],
  ["adverb", String.raw`\(ADV\)|ADV|trạng từ|seldom|rarely|never|hardly|lately|nearly|highly|hard|late|far|significantly|considerably|substantially`],
  ["auxiliary", String.raw`am/is/are/was/were|is/are/was/were|have/has/had|have/has|has/have|do/does/did|do/does|am/is/are|was/were|has been|have been|will be|trợ động từ|being|been|have|has|had|did|does|do|be|is|are|was|were|am`],
  ["participle", String.raw`V3/V-ed|V3|V-ed`],
  ["ing", String.raw`V-ing`],
  ["infinitive", String.raw`V-inf|TO-V`],
  ["linkingVerb", String.raw`remain|stay|seem|appear|become|look|feel`],
  ["verb", String.raw`V2/were|V2/V-ed|V\(s/es\)|V2|VERB|V|keep|make|find|leave|get|said|reported|expected|estimated|believed|scheduled|supposed|decide|plan|intend|agree|refuse|promise|offer|afford|manage|consider|suggest|recommend|postpone|delay|avoid|finish|appreciate|enjoy|request|require|insist|mandate|wish|prefer|work|study|arrive|submit|spend|having`],
  ["time", String.raw`mốc thời gian|khoảng thời gian|mốc|days/years`],
] as const;
const patterns=groups.map(([role,source])=>({role,pattern:new RegExp("(?<![\\p{L}\\p{N}])(?:"+source+")(?![\\p{L}\\p{N}])","giu")}));

export function highlightFormulaNotation(formula:string, force=false){
  const spans:{start:number;end:number;role:SemanticRole}[]=[];
  // Do not decorate ordinary explanatory sentences (e.g. the Tenses overview).
  if (!force && !/[+|/=>]|\b(?:V[23]?|NOUN|Adj|ADV)\b/i.test(formula) && !/^(?:information,|Both A)/.test(formula)) return [{text:formula}];
  for(const {role,pattern} of patterns){
    for(const match of formula.matchAll(pattern)){
      const start=match.index!,end=start+match[0].length;
      spans.push({start,end,role});
    }
  }
  const selected:typeof spans=[];
  for(const span of spans.sort((a,b)=>(b.end-b.start)-(a.end-a.start))) if(!selected.some(s=>span.start<s.end&&span.end>s.start))selected.push(span);
  selected.sort((a,b)=>a.start-b.start);
  const result:{text:string;role?:SemanticRole}[]=[];let cursor=0;
  for(const s of selected){if(s.start>cursor)result.push({text:formula.slice(cursor,s.start)});result.push({text:formula.slice(s.start,s.end),role:s.role});cursor=s.end;}
  if(cursor<formula.length)result.push({text:formula.slice(cursor)});
  return result;
}

/** Split only top-level comparisons, not alternatives within a grammatical phrase. */
export function splitFormulaDisplayRows(formula: string): string[] {
  const rows: string[] = [];
  let depth = 0, start = 0;
  for (let i = 0; i < formula.length; i++) {
    const ch = formula[i];
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if (depth !== 0) continue;
    const delimiter = formula.slice(i).match(/^\s+\|\s+|^\s+vs\s+|^;\s*hoặc\s+|^\s+hoặc\s+/i);
    if (!delimiter) continue;
    rows.push(formula.slice(start, i).trim());
    i += delimiter[0].length - 1;
    start = i + 1;
  }
  rows.push(formula.slice(start).trim());
  return rows.filter(Boolean);
}

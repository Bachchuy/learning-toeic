// Reviewed G1/G2 English fragments inside Vietnamese explanations.
// This is presentation, not automatic POS classification. Longer phrases win.
const fragments=[
 "a great success","a business plan","great","success","remains available","are agreeable","Be (am/is/are)","The room remains quiet","remains remarkably quiet","quiet","room","remarkably","keep records secure","make","keep","find","has successfully completed","have + V3","already","extremely useful","very quickly","unfortunately","checked the figures carefully","waited patiently","drove carefully along the road","remark","remarkable","remarkably","a remarkable success","completed","successfully","successful","remains quiet","remains","hallway","securely","secure","security","customer records","records","Keep + O + Adj","has carefully inspected","has","carefully","inspected","inspect","exceptional","exception","exceptionally useful","exceptionally","useful","a +","am/is/are","remain","stay","seem","appear","become","look","available","agreeable","patiently","worked carefully","remain","V3"
];
const extraFragments=["approved","will notify","will","notify","must/can/should","must","can","should","-ize/-ise","-ize","-ise","-en","-ate","-ify","finalize","organise","widen","strengthen","participate","simplify","clarify","decide","decision","decisive","decisively","rely","reliance","reliable","reliably","compete","competition","competitor","competitive","competitively","succeed","applicant","application","friendly","costly","timely","orderly","in a timely manner","manner","appropriate","separate","duplicate","Please duplicate this key","a duplicate copy","copy","duplication","replace","replacement","replaceable","replacing","reports","checks","check","the figures","efficient","efficiently","prompt","promptly","-ly","V-ing","to"
];
const escape=(value:string)=>value.replace(/[.*+?^$${}()|[\]\\]/g,"\\$&");
const makePattern=(words:string[])=>new RegExp("(?<![\\p{L}\\p{N}])("+[...words].sort((a,b)=>b.length-a.length).map(escape).join("|")+")(?![\\p{L}\\p{N}])","giu");
const pattern=makePattern(fragments),extendedPattern=makePattern([...fragments,...extraFragments,"operates","must replace","simplification","simple","delivers","applications","applicants","friend","friendship","welcome","duplicate the invoice","invoice","figures","carefully checks","major","a major success","advertising campaign","campaign","installed","additional applicant","an additional applicant","a timely","efficiently","please","Please","Keep a duplicate copy"]);
export function splitInlineEnglish(text:string,extended=false){
 const segments:{text:string;english:boolean}[]=[];let cursor=0;
 for(const m of text.matchAll(extended?extendedPattern:pattern)){
  const i=m.index!;
  if(i>cursor)segments.push({text:text.slice(cursor,i),english:false});
  segments.push({text:m[0],english:true});cursor=i+m[0].length;
 }
 if(cursor<text.length)segments.push({text:text.slice(cursor),english:false});
 return segments;
}
export function InlineEnglish({text,enabled=true}:{text:string;enabled?:boolean|"extended"}){
 if(!enabled)return <>{text}</>;
 return <>{splitInlineEnglish(text,enabled==="extended").map((s,i)=>s.english?<span key={i} lang="en" data-inline-english className="rounded-sm bg-[#E0E7FF] px-0.5 font-semibold italic text-[#3730A3] box-decoration-clone">{s.text}</span>:s.text)}</>;
}

// Semantic roles describe the teaching focus, not an automatic POS tagger.
export const SEMANTIC_ROLES = {
 possessive:{label:"Sở hữu",ink:"#6D28D9",bg:"#F3E8FF"},
 noun:{label:"Danh từ / cụm danh từ",ink:"#0F766E",bg:"#CCFBF1"},
 adjective:{label:"Tính từ",ink:"#9A3412",bg:"#FFEDD5"},
 adverb:{label:"Trạng từ",ink:"#1D4ED8",bg:"#DBEAFE"},
 ing:{label:"Dạng V-ing / cụm V-ing",ink:"#3F6212",bg:"#ECFCCB"},
 preposition:{label:"Giới từ",ink:"#4338CA",bg:"#E0E7FF"},
 verb:{label:"Động từ",ink:"#B91C1C",bg:"#FEE2E2"},
 verbSuffix:{label:"Hậu tố gợi ý động từ",ink:"#B91C1C",bg:"#FEE2E2"},
 linkingVerb:{label:"Động từ nối",ink:"#B91C1C",bg:"#FEE2E2"},
 relative:{label:"Đại từ quan hệ",ink:"#7E22CE",bg:"#FAE8FF"},
 auxiliary:{label:"Trợ động từ / cụm trợ động",ink:"#475569",bg:"#E2E8F0"},
 participle:{label:"V3 / quá khứ phân từ",ink:"#9D174D",bg:"#FCE7F3"},
 determiner:{label:"Mạo từ / từ hạn định",ink:"#6D28D9",bg:"#EDE9FE"},
 quantifier:{label:"Lượng từ",ink:"#6D28D9",bg:"#EDE9FE"},
 subject:{label:"Chủ ngữ (trọng tâm)",ink:"#0F766E",bg:"#CCFBF1"},
 object:{label:"Tân ngữ",ink:"#0369A1",bg:"#E0F2FE"},
 modal:{label:"Modal / cấu trúc tình thái",ink:"#7E22CE",bg:"#FAE8FF"},
 time:{label:"Mốc / khoảng thời gian",ink:"#92400E",bg:"#FEF3C7"},
 connector:{label:"Từ nối",ink:"#4338CA",bg:"#E0E7FF"},
 infinitive:{label:"To-infinitive",ink:"#B91C1C",bg:"#FEE2E2"},
 dependent:{label:"Thành phần phụ",ink:"#475569",bg:"#E2E8F0"},
 pronoun:{label:"Đại từ",ink:"#0E7490",bg:"#CFFAFE"},
 comparison:{label:"Cấu trúc so sánh",ink:"#0F766E",bg:"#CCFBF1"},
 fixedPhrase:{label:"Cụm cố định / cấu trúc",ink:"#4338CA",bg:"#E0E7FF"},
} as const;
export type SemanticRole=keyof typeof SEMANTIC_ROLES;
export type SemanticSpan={start:number;text:string;role:SemanticRole};
export function semanticLabel(span:SemanticSpan){
 if(span.role==="possessive")return /['’]s\b|s['’]$/.test(span.text)?"Sở hữu cách":"Tính từ sở hữu";
 return SEMANTIC_ROLES[span.role].label;
}
export function splitSemanticText(text:string,spans:readonly SemanticSpan[]){
 const result:{text:string;span?:SemanticSpan}[]=[];let cursor=0;
 for(const span of spans){
  if(span.start<cursor||text.slice(span.start,span.start+span.text.length)!==span.text||!span.text||!Object.hasOwn(SEMANTIC_ROLES,span.role))continue;
  if(span.start>cursor)result.push({text:text.slice(cursor,span.start)});
  result.push({text:span.text,span});cursor=span.start+span.text.length;
 }
 if(cursor<text.length)result.push({text:text.slice(cursor)});
 return result;
}

// Context-specific morphology: authored whole-word anchors, not suffix guessing.
export const VERB_SUFFIX_RULE="Hậu tố Động từ thông dụng (-ize, -en, -ate, -ify)";
const suffixTargets:Record<string,readonly [string,string]>={
 "The project manager will notify all stakeholders once the inspection is completed.":["notify","ify"],
 "We need to widen our distribution network to reach rural consumers.":["widen","en"],
 "We will finalize the contract tomorrow.":["finalize","ize"],
 "All employees participate in the training.":["participate","ate"],
 "The new system will simplify the process.":["simplify","ify"],
 "The team will organise the event.":["organise","ise"],
};
export function getRuleFocusSpans(rule:string|undefined,sentence:string):SemanticSpan[]|undefined{
 if(rule!==VERB_SUFFIX_RULE)return undefined;
 const target=Object.hasOwn(suffixTargets,sentence)?suffixTargets[sentence]:undefined;
 if(!target)return [];
 const [word,suffix]=target;
 const start=sentence.indexOf(word);
 return start>=0&&word.endsWith(suffix)?[{start:start+word.length-suffix.length,text:suffix,role:"verbSuffix"}]:[];
}

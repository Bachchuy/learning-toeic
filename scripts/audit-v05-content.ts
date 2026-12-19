import {CURATED_DECKS} from "../src/data/curated-decks";
import {eligibleCloze} from "../src/core/contextual-cloze";
import {collocationCards,collocationGroups} from "../src/core/collocation-lab";
import {CONTEXT_PASSAGES} from "../src/data/contextual-reading";
import {CONTRAST_GROUPS} from "../src/data/confusable-words";
// Read-only structural audit. Neither coverage nor absence of a flag proves linguistic validity.
const decks=CURATED_DECKS.map(d=>{
 const cloze=eligibleCloze(d.items),cards=collocationCards(d.items),groups=collocationGroups(cards);
 const norm=(s:string)=>s.toLowerCase().replace(/\s+/g," ").trim();
 const keys=cloze.map(c=>JSON.stringify([norm(c.prompt.before),norm(c.prompt.after),norm(c.prompt.meaning),norm(c.prompt.pos)]));
 return {id:d.id,rows:d.items.length,cloze:cloze.length,clozeDuplicatePrompts:keys.length-new Set(keys).size,collocations:cards.length,collocationPatterns:groups.length,multiAnswerPatterns:groups.filter(g=>g.length>1).length,multiAnswerPhrases:groups.filter(g=>g.length>1).flat().length,mixedKeywordPatterns:groups.filter(g=>new Set(g.map(c=>norm(c.keyword))).size>1).length,mixedGlossPatterns:groups.filter(g=>new Set(g.map(c=>norm(c.meaning))).size>1).length,maxAlternatives:Math.max(0,...groups.map(g=>g.length)),exactExamples:cards.filter(c=>c.example).length};
});
const positions=(questions:{options:string[];correct:string}[])=>questions.reduce((counts,q)=>{const pos=q.options.indexOf(q.correct);counts[pos]=(counts[pos]||0)+1;return counts},[0,0,0,0]);
console.log(JSON.stringify({decks,contrasts:{groups:CONTRAST_GROUPS.length,questions:CONTRAST_GROUPS.flatMap(g=>g.questions).length,answerPositions:positions(CONTRAST_GROUPS.flatMap(g=>g.questions))},reading:{passages:CONTEXT_PASSAGES.length,questions:CONTEXT_PASSAGES.flatMap(p=>p.questions).length,answerPositions:positions(CONTEXT_PASSAGES.flatMap(p=>p.questions))},linguisticCertification:false,release:"HOLD"},null,2));

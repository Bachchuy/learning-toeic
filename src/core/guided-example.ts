/** Highlight exact, complete target tokens only; preserve the source text byte-for-byte. */
export function guidedExampleParts(sentence:string,target:string):{text:string;highlight:boolean}[]{
  const term=target.trim();
  if(!term||!/[\p{L}\p{N}]/u.test(term))return [{text:sentence,highlight:false}];
  const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\s+/g,"\\s+");
  const re=new RegExp("(?<![\\p{L}\\p{N}_])"+escaped+"(?![\\p{L}\\p{N}_])","giu");
  const parts:{text:string;highlight:boolean}[]=[];
  let cursor=0;
  for(const m of sentence.matchAll(re)){
    const i=m.index!;
    if(i>cursor)parts.push({text:sentence.slice(cursor,i),highlight:false});
    parts.push({text:m[0],highlight:true});cursor=i+m[0].length;
  }
  if(cursor<sentence.length||!parts.length)parts.push({text:sentence.slice(cursor),highlight:false});
  return parts;
}

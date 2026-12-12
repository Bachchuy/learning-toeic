/** Locate only a unique, exact excerpt. Never infer a quote from explanation prose. */
export function findUniqueReadingEvidence(content:string,clue?:string):{start:number;end:number}|null {
  const quote=clue?.trim();
  if(!quote||quote.length<8||quote.length>600)return null;
  const start=content.indexOf(quote);
  if(start<0||content.indexOf(quote,start+1)!==-1)return null;
  return {start,end:start+quote.length};
}

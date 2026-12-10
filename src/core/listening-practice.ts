export type WordEdit={kind:"match"|"replace"|"missing"|"extra";expected?:string;actual?:string};
export interface DictationResult {edits:WordEdit[];matches:number;substitutions:number;deletions:number;insertions:number;referenceWords:number;wordErrorRate:number|null;exact:boolean}
export function tokenizeDictation(text:string):string[]{
  return text.normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").match(/[a-z0-9]+(?:'[a-z0-9]+)*/g)??[];
}
/** Word-level Levenshtein, case/punctuation insensitive. Contractions remain distinct. */
export function compareDictation(reference:string,answer:string):DictationResult{
  const r=tokenizeDictation(reference),a=tokenizeDictation(answer);
  // Inputs are constrained by the exercise UI. Guard against unbounded quadratic allocation.
  if(r.length>250||a.length>250)throw new RangeError("Dictation limited to 250 words");
  const dp=Array.from({length:r.length+1},()=>Array<number>(a.length+1).fill(0));
  for(let i=0;i<=r.length;i++)dp[i][0]=i;
  for(let j=0;j<=a.length;j++)dp[0][j]=j;
  for(let i=1;i<=r.length;i++)for(let j=1;j<=a.length;j++)dp[i][j]=Math.min(dp[i-1][j]+1,dp[i][j-1]+1,dp[i-1][j-1]+Number(r[i-1]!==a[j-1]));
  const edits:WordEdit[]=[];
  let i=r.length,j=a.length;
  while(i||j){
    if(i&&j&&r[i-1]===a[j-1]&&dp[i][j]===dp[i-1][j-1]){edits.push({kind:"match",expected:r[--i],actual:a[--j]});}
    else if(i&&j&&dp[i][j]===dp[i-1][j-1]+1){edits.push({kind:"replace",expected:r[--i],actual:a[--j]});}
    else if(i&&dp[i][j]===dp[i-1][j]+1){edits.push({kind:"missing",expected:r[--i]});}
    else{edits.push({kind:"extra",actual:a[--j]});}
  }
  edits.reverse();
  const count=(kind:WordEdit["kind"])=>edits.filter(e=>e.kind===kind).length;
  return {edits,matches:count("match"),substitutions:count("replace"),deletions:count("missing"),insertions:count("extra"),referenceWords:r.length,wordErrorRate:r.length?dp[r.length][a.length]/r.length:null,exact:dp[r.length][a.length]===0&&r.length>0};
}

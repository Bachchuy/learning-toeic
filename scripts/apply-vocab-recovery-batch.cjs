/* Apply an explicitly authored ledger to source only; reject partial or mismatched batches. */
const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,"..");
const name=process.argv[2];
if(!/^V02B_BATCH\d{2}\.json$/.test(name??""))throw Error("Expected V02B_BATCHnn.json");
const p=path.join(root,"src/data/curated-decks/essential-600-words.json");
const raw=fs.readFileSync(p,"utf8"),items=JSON.parse(raw);
const batch=JSON.parse(fs.readFileSync(path.join(root,"docs/data/vocab-recovery",name),"utf8"));
const templates=new Set(["factor|element|aspect|component","handle|manage|perform|execute","suitable|standard|proper|effective"]);
const allowed=new Set(["meaning","explanation","example","example_translation","word_families","collocations","synonyms","usage_note"]);
const seen=new Set(),render=x=>JSON.stringify(x,null,2).split("\n").map(l=>"  "+l).join("\n");let s=raw;
for(const r of batch){
 const x=items[r.row];
 if(!x||x.word!==r.word||x.part_of_speech!==r.pos||x.topic!==r.topic||seen.has(r.row)||!templates.has(x.synonyms?.join("|")))throw Error("Identity or template mismatch: "+r.word);
 if(Object.keys(r.patch).some(k=>!allowed.has(k))||Boolean(r.patch.example)!==Boolean(r.patch.example_translation)||!r.patch.meaning||!r.patch.explanation||!r.patch.usage_note||!r.patch.collocations?.length||!Array.isArray(r.patch.synonyms)||templates.has(r.patch.synonyms.join("|")))throw Error("Invalid patch: "+r.word);
 seen.add(r.row);const from=render(x),to=render({...x,...r.patch});
 if(!s.includes(from)||s.indexOf(from)!==s.lastIndexOf(from))throw Error("Formatting ambiguity: "+r.word);
 s=s.replace(from,to);
}
const out=JSON.parse(s);
if(out.length!==615||out.some((x,i)=>Object.keys(items[i]).some(k=>!allowed.has(k)&&JSON.stringify(x[k])!==JSON.stringify(items[i][k]))))throw Error("Identity changed");
fs.writeFileSync(p,s);
console.log(JSON.stringify({corrected:seen.size,remaining:out.filter(x=>templates.has(x.synonyms?.join("|"))).length,rows:out.length}));

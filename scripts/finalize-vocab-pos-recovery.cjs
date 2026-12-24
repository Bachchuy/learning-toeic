const fs=require("node:fs"),path=require("node:path");
const root=path.join(__dirname,".."),p=path.join(root,"src/data/curated-decks/essential-600-words.json");
const ledger=path.join(root,"docs/data/vocab-recovery/V02B_BATCH14.json");
const prior=path.join(root,"docs/data/vocab-recovery/V02B_BATCH13.json");
const raw=fs.readFileSync(p,"utf8"),items=JSON.parse(raw),batch13=JSON.parse(fs.readFileSync(prior,"utf8"));
const defs=[
{row:116,word:"fashion",pos:"adj.",topic:"Museums",corrected_pos:"n.",source:"https://dictionary.cambridge.org/dictionary/english/fashion",patch:{meaning:"Thời trang, mốt; phong cách",explanation:"Xu hướng hoặc phong cách được ưa chuộng trong một thời kỳ.",collocations:["in fashion","out of fashion","fashion industry"],synonyms:[],word_families:[{pos:"adjective",word:"fashionable",meaning_vi:"hợp thời trang"}],usage_note:"fashion là danh từ trong nghĩa này; fashionable là tính từ. out of fashion = lỗi thời."}},
{row:404,word:"stage",pos:"n.",topic:"Events",corrected_pos:"v.",source:"https://dictionary.cambridge.org/dictionary/english/stage",patch:{meaning:"Tổ chức; dàn dựng",explanation:"Sắp xếp và tiến hành một sự kiện hoặc buổi biểu diễn.",collocations:["stage an event","stage an exhibition","stage a performance"],synonyms:[],word_families:[],usage_note:"stage + sự kiện = tổ chức; stage là danh từ khi chỉ sân khấu hoặc giai đoạn."}}
];
const templates=new Set(["factor|element|aspect|component","handle|manage|perform|execute","suitable|standard|proper|effective"]);
let out=raw;const render=x=>JSON.stringify(x,null,2).split("\n").map(l=>"  "+l).join("\n");
function replace(old,next){const from=render(old);if(!out.includes(from)||out.indexOf(from)!==out.lastIndexOf(from))throw Error("Ambiguous formatting "+old.word);out=out.replace(from,render(next));}
for(const r of defs){const x=items[r.row];if(x.word!==r.word||x.part_of_speech!==r.pos||x.topic!==r.topic||!templates.has(x.synonyms?.join("|")))throw Error("POS identity mismatch "+r.word);r.evidence="wordnet-and-cambridge-search-retrieved";replace(x,{...x,...r.patch,part_of_speech:r.corrected_pos});}
const a=items[370],b=batch13.find(r=>r.row===370);if(a.word!=="audience"||a.example!==b.patch.example)throw Error("audience identity mismatch");
b.patch.example="The programme attracts a large audience around the world.";b.patch.example_translation="Chương trình thu hút đông đảo khán giả trên khắp thế giới.";
replace(a,{...a,example:b.patch.example,example_translation:b.patch.example_translation});
const parsed=JSON.parse(out);if(parsed.length!==items.length)throw Error("row count");
const changes=new Set([116,404,370]);for(let i=0;i<items.length;i++){const old=items[i],n=parsed[i];if(!changes.has(i)&&JSON.stringify(old)!==JSON.stringify(n))throw Error("unrelated row "+i);for(const key of ["word","topic","phonetic","image_url","audio_url"])if(old[key]!==n[key])throw Error("protected field "+key);}
fs.writeFileSync(p,out);fs.writeFileSync(ledger,JSON.stringify(defs,null,2)+"\n");fs.writeFileSync(prior,JSON.stringify(batch13,null,2)+"\n");console.log(JSON.stringify({correctedPOS:defs.length,exampleRepair:1,remaining:parsed.filter(x=>templates.has(x.synonyms?.join("|"))).length}));

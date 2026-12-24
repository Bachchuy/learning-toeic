"""V02C: broad US lexical citation pronunciation, NOT a connected-speech transcript."""
import json, re, hashlib, pathlib, urllib.request, collections
ROOT=pathlib.Path(__file__).resolve().parents[1]
URL="https://raw.githubusercontent.com/cmusphinx/cmudict/master/cmudict.dict"
LICENSE="https://raw.githubusercontent.com/cmusphinx/cmudict/master/LICENSE"
P=ROOT/"src/data/curated-decks/it-vocab.json"
DOC=ROOT/"docs/data/vocab-recovery"
temp=ROOT/"scripts/v02c-cmu-temp.dict"
raw=temp.read_bytes() if temp.exists() else urllib.request.urlopen(URL,timeout=30).read()
d=collections.defaultdict(list)
for line in raw.decode("utf8").splitlines():
    if not line.strip() or line.startswith(";;;"):continue
    p=line.split("#",1)[0].split()
    d[re.sub(r"\(\d+\)$","",p[0])].append(p[1:])
# CMUdict phonemes; stress attaches to an approximate maximal onset.
base=dict(zip("AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH".split(),"ɑ æ ʌ ɔ aʊ aɪ b tʃ d ð ɛ ɝ eɪ f ɡ h ɪ i dʒ k l m n ŋ oʊ ɔɪ p ɹ s ʃ t θ ʊ u v w j z ʒ".split()))
onsets=set("B R|B L|D R|D W|F R|F L|G R|G L|K R|K L|K W|P R|P L|S K|S P|S T|S L|S M|S N|S W|SH R|T R|TH R|TH W|S K R|S K W|S P R|S P L|S T R".split("|"))
onsets.update(c+" Y" for c in "B D F G HH K L M N P S T TH V".split())
def ipa(phones):
    vowels=[i for i,p in enumerate(phones) if p[-1:].isdigit()]
    marks={}
    if len(vowels)>1:
        for vi,i in enumerate(vowels):
            if phones[i][-1] not in "12":continue
            if vi==0:j=0
            else:
                prev=vowels[vi-1]; j=i
                for size in range(min(3,i-prev-1),0,-1):
                    candidate=phones[i-size:i]
                    if (size==1 and candidate[0]!="NG") or " ".join(candidate) in onsets:
                        j=i-size;break
            marks[j]="ˈ" if phones[i][-1]=="1" else "ˌ"
    out=[]
    for i,p in enumerate(phones):
        stress=p[-1] if p[-1].isdigit() else ""
        k=p[:-1] if stress else p
        v="ə" if p=="AH0" else "ɚ" if p=="ER0" else base[k]
        out.append(marks.get(i,"")+v)
    return "".join(out)
# Explicitly reviewed editorial technical pronunciations; not dictionary attestations.
manual={
 "overcommitted":"ˌoʊvəɹkəˈmɪtɪd","timebox":"ˈtaɪmbɑks",
 "reprioritize":"ˌɹiːpɹaɪˈɔɹətaɪz","descope":"diːˈskoʊp",
 "nits":"nɪts","rebase":"ɹiːˈbeɪs","refactor":"ɹiːˈfæktɚ",
 "README":"ˈɹiːdmiː","iterate":"ˈɪtəɹeɪt","Figma":"ˈfɪɡmə"
}
letters={c:ipa(d[c.lower()][0]) for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" if c.lower() in d}
letters.update({"A":"eɪ","I":"aɪ","R":"ɑɹ","Z":"zi"})
acronyms={"PO","API","LGTM","PR","PRs","CI","ETA","A","B"}
# Sense-dependent dictionary variants, explicit per row.
variants={(464,"estimate"):1,(465,"estimate"):1,(507,"estimate"):0,(508,"estimate"):0,(511,"update"):1,(619,"update"):1,(625,"updates"):1,(517,"impact"):1,(589,"conflicts"):1,(770,"lead"):1,(552,"recap"):1,(688,"today's"):0}
def tokenise(s):
    s=s.replace("’","'").replace("80%","eighty percent").replace("30","thirty").replace("A/B","A B").replace("vs.","versus")
    if re.search(r"\d|%",s):raise ValueError("Unhandled numeric token "+s)
    return re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?",s)
def resolve(row,token):
    w=token.lower()
    if token in acronyms:
        return " ".join(letters[c] for c in token.rstrip("s"))+("z" if token.endswith("s") else ""),"letter-name-composition"
    if token in manual:return manual[token],"editorial-technical"
    if w in manual:return manual[w],"editorial-technical"
    if token in ("Minh","Lan"):
        return ipa(d[w][0]),"english-name-approximation"
    if w not in d:raise ValueError("Unresolved "+token)
    return ipa(d[w][variants.get((row,w),0)]),"cmudict"
def missing(x):return (x.get("phonetic") or "").strip() in ("","/","//")
original=P.read_text(encoding="utf8"); items=json.loads(original)
pending=[i for i,x in enumerate(items) if missing(x)]
if len(items)!=778 or len(pending)!=212:raise ValueError("Unexpected baseline")
ledger=[]
out=original
def render(x):return "\n".join("  "+l for l in json.dumps(x,ensure_ascii=False,indent=2).splitlines())
for row in pending:
    x=items[row]
    if x["part_of_speech"]!="phrase":raise ValueError("Expected sentence")
    words=tokenise(x["word"]);parts=[]
    for token in words:
        pron,method=resolve(row,token)
        parts.append({"token":token,"ipa":pron,"method":method})
    value="/"+ " ".join(p["ipa"] for p in parts)+"/"
    before=render(x); after=render({**x,"phonetic":value})
    if out.count(before)!=1:raise ValueError("Formatting identity mismatch "+str(row))
    out=out.replace(before,after,1)
    ledger.append({"row":row,"word":x["word"],"topic":x["topic"],"previous":x["phonetic"],"phonetic":value,"status":"generated-lexical-us-reference-not-audio-aligned","tokens":parts})
new=json.loads(out)
for i,(a,b) in enumerate(zip(items,new)):
    if {k:v for k,v in a.items() if k!="phonetic"}!={k:v for k,v in b.items() if k!="phonetic"}:raise ValueError("Unrelated mutation")
    if i not in pending and a!=b:raise ValueError("Existing IPA changed")
    if missing(b):raise ValueError("Missing IPA")
license_text=urllib.request.urlopen(LICENSE,timeout=20).read()
(DOC/"V02C_CMU_LICENSE.txt").write_bytes(license_text)
(DOC/"V02C_IPA_LEDGER.json").write_text(json.dumps({"source":URL,"sha256":hashlib.sha256(raw).hexdigest(),"method":"CMU ARPAbet to broad lexical US IPA; editorial exceptions explicitly labeled; no audio alignment","rows":ledger},ensure_ascii=False,indent=2)+"\n",encoding="utf8")
P.write_bytes(out.encode("utf8"))
print(json.dumps({"updated":len(ledger),"topics":dict(collections.Counter(r["topic"] for r in ledger)),"tokenMethods":dict(collections.Counter(t["method"] for r in ledger for t in r["tokens"])),"exceptionRows":sum(any(t["method"]!="cmudict" for t in r["tokens"]) for r in ledger)},ensure_ascii=False))

"""Read-only semantic diff of curated decks against the current Git HEAD. No DB access."""
import json
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
FIELDS=("word","topic","audio_url","phonetic","part_of_speech","meaning","example","example_translation","collocations","synonyms","antonyms","word_family","explanation")
for p in sorted((ROOT/"src/data/curated-decks").glob("*.json")):
    rel=p.relative_to(ROOT).as_posix()
    old=json.loads(subprocess.check_output(["git","show","HEAD:"+rel],cwd=ROOT))
    new=json.loads(p.read_text(encoding="utf8"))
    assert len(old)==len(new),(rel,"row count")
    assert [(x.get("word"),x.get("topic")) for x in old]==[(x.get("word"),x.get("topic")) for x in new],(rel,"word/topic/order")
    changed={f:sum(a.get(f)!=b.get(f) for a,b in zip(old,new)) for f in sorted(set().union(*(x.keys() for x in old+new)))}
    print(json.dumps({"file":p.name,"rows":len(new),"changedRows":sum(a!=b for a,b in zip(old,new)),"changedFields":{f:c for f,c in changed.items() if c},"missingIPA":sum(not str(x.get("phonetic") or "").strip() for x in new),"missingMeaning":sum(not str(x.get("meaning") or "").strip() for x in new)},ensure_ascii=False))

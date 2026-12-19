"""Local-only migration/concurrency check. Schema-only copy; never reads learner rows."""
from pathlib import Path
import subprocess
import uuid
import json
import time
from concurrent.futures import ThreadPoolExecutor

CONTAINER = "supabase_db_learning-toeic-preview"
DB = "fsrs_v04e_" + uuid.uuid4().hex[:12]
ROOT = Path(__file__).resolve().parent.parent

def docker(*args, data=None):
    r = subprocess.run(["docker", "exec", "-i", CONTAINER, *args], input=data,
                       capture_output=True, timeout=90)
    if r.returncode:
        raise RuntimeError(r.stderr.decode("utf-8", "replace"))
    return r.stdout

def sql(query, db=DB):
    return docker("psql", "-X", "-qAt", "-U", "postgres", "-d", db,
                  "-v", "ON_ERROR_STOP=1", data=query.encode("utf8")).decode().strip()

def check(condition, name):
    if not condition:
        raise AssertionError(name)
    print("PASS:", name, flush=True)

def fixture(user, vocab):
    return f"""
INSERT INTO auth.users(instance_id,id,aud,role,email,encrypted_password,created_at,updated_at,raw_user_meta_data)
VALUES('00000000-0000-0000-0000-000000000000','{user}','authenticated','authenticated','{user}@example.invalid','hash',now(),now(),'{{"full_name":"Synthetic FSRS"}}');
INSERT INTO public.vocab_entries(id,user_id,word,lemma,meaning,context_sentence)
VALUES('{vocab}','{user}','fsrs fixture','fsrs fixture','fixture','fixture');
UPDATE public.review_cards SET due=now()-interval '1 minute' WHERE vocab_entry_id='{vocab}';
"""

def call(card, user, reps=0):
    return f"SELECT public.record_card_review_v2('{card}','{user}',{reps},1,2,5,statement_timestamp()+interval '10 minutes',statement_timestamp(),{reps+1},0,1,3);"

created = False
try:
    docker("createdb", "-U", "postgres", "-T", "template0", DB)
    created = True
    dump = docker("pg_dump", "-U", "supabase_admin", "-d", "postgres", "--schema-only")
    docker("psql", "-X", "-q", "-U", "supabase_admin", "-d", DB, "-v", "ON_ERROR_STOP=1", data=dump)
    check(True, "isolated schema-only clone")
    u,v = str(uuid.uuid4()),str(uuid.uuid4())
    sql(fixture(u,v))
    card=sql(f"SELECT id FROM public.review_cards WHERE vocab_entry_id='{v}';")
    sql(f"UPDATE public.review_cards SET state=1,stability=2,difficulty=5,reps=1,last_review=now()-interval '11 minutes' WHERE id='{card}';")
    before=sql(f"SELECT to_jsonb(c) FROM public.review_cards c WHERE id='{card}';")
    migration=(ROOT/"supabase/migrations/20261213000001_fsrs_learning_steps_and_cas.sql").read_text(encoding="utf8")
    sql("BEGIN;\n"+migration+"\nCOMMIT;")
    after=json.loads(sql(f"SELECT to_jsonb(c) FROM public.review_cards c WHERE id='{card}';"))
    check(after.pop("learning_steps")==0 and after==json.loads(before),"legacy row unchanged except new step field")
    sql("CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;")
    tap=sql("SET search_path=public,extensions;\n"+(ROOT/"supabase/tests/04_fsrs_learning_steps_and_cas.sql").read_text(encoding="utf8"))
    check("ok 1 -" in tap and "not ok" not in tap,"existing pgTAP contract")
    topic_migration=(ROOT/"supabase/migrations/20261213000002_normalized_review_topic.sql").read_text(encoding="utf8")
    sql("BEGIN;\n"+topic_migration+"\nCOMMIT;")
    check(sql(f"SELECT review_topic FROM public.vocab_entries WHERE id='{v}';")=="Chung","legacy missing topic normalized")
    for metadata,expected in [({}, "Chung"),({"topic":None},"Chung"),({"topic":7},"Chung"),({"topic":" \t\n "},"Chung"),({"topic":" Chung "},"Chung"),({"topic":"  Travel\t"},"Travel"),({"topic":"Travel, Work (A)"},"Travel, Work (A)")]:
        raw=json.dumps(metadata,ensure_ascii=False).replace("'","''")
        sql(f"UPDATE public.vocab_entries SET metadata='{raw}'::jsonb WHERE id='{v}';")
        row=json.loads(sql(f"SELECT jsonb_build_object('topic',review_topic,'metadata',metadata) FROM public.vocab_entries WHERE id='{v}';"))
        check(row=={"topic":expected,"metadata":metadata},"derived topic and source metadata preserved: "+repr(expected))
        check(sql(f"SELECT count(*) FROM public.review_cards c JOIN public.vocab_entries e ON e.id=c.vocab_entry_id WHERE c.user_id='{u}' AND e.review_topic='{expected}';")=="1","normalized topic joins review card")
    # Race two separate backends. A holds the row lock after a successful rating.
    u,v=str(uuid.uuid4()),str(uuid.uuid4())
    sql(fixture(u,v))
    card=sql(f"SELECT id FROM public.review_cards WHERE vocab_entry_id='{v}';")
    with ThreadPoolExecutor(max_workers=2) as pool:
        a=pool.submit(sql,"BEGIN; SET LOCAL application_name='v04e_first'; "+call(card,u)+" SELECT pg_sleep(4); COMMIT;")
        deadline=time.monotonic()+12
        while time.monotonic()<deadline:
            if sql("SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND application_name='v04e_first' AND wait_event='PgSleep';")=="1":
                break
            time.sleep(.1)
        else:
            raise AssertionError("first transaction did not reach lock-holding sleep")
        b=pool.submit(sql,"SET application_name='v04e_second'; "+call(card,u))
        observed=False
        while time.monotonic()<deadline:
            if sql("SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND application_name='v04e_second' AND wait_event_type='Lock';")=="1":
                observed=True
                break
            if b.done(): break
            time.sleep(.1)
        first=json.loads(a.result().splitlines()[0])
        second=json.loads(b.result())
    check(observed,"second backend demonstrably waited on transaction lock")
    check(first["success"] is True and second["error"]=="STALE_CARD","concurrent duplicate rejected")
    check(sql(f"SELECT reps||':'||learning_steps||':'||(SELECT count(*) FROM public.card_reviews WHERE card_id='{card}') FROM public.review_cards WHERE id='{card}';")=="1:1:1","one update and one review log")
    # Inject failure at log insertion, verifying transaction rollback without touching real rows.
    sql(f"UPDATE public.review_cards SET due=now()-interval '1 second',last_review=now()-interval '11 minutes' WHERE id='{card}';")
    before=sql(f"SELECT to_jsonb(c) FROM public.review_cards c WHERE id='{card}';")
    sql("CREATE FUNCTION public.v04e_fail_log() RETURNS trigger LANGUAGE plpgsql AS $$BEGIN RAISE EXCEPTION 'injected log failure'; END;$$; CREATE TRIGGER v04e_fail_log BEFORE INSERT ON public.card_reviews FOR EACH ROW EXECUTE FUNCTION public.v04e_fail_log();")
    try:
        sql(call(card,u,1))
    except RuntimeError as e:
        check("injected log failure" in str(e),"injected log failure reached")
    else:
        raise AssertionError("expected transaction failure")
    check(sql(f"SELECT to_jsonb(c) FROM public.review_cards c WHERE id='{card}';")==before,"schedule unchanged on log failure")
    check(sql(f"SELECT count(*) FROM public.card_reviews WHERE card_id='{card}';")=="1","no extra log after rollback")
    print("V04E DATABASE CONTRACT PASS",flush=True)
finally:
    if created:
        docker("dropdb","-U","postgres","--force",DB)
        print("Disposable database removed",flush=True)

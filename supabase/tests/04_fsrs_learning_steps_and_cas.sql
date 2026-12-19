-- Run after migration using pgTAP, with synthetic fixtures rolled back.
BEGIN;
SELECT plan(1);
DO $$
DECLARE u uuid:=gen_random_uuid(); v uuid:=gen_random_uuid(); c uuid; r jsonb; t timestamptz:=statement_timestamp(); n integer;
BEGIN
 IF has_function_privilege('authenticated','public.record_card_review_v2(uuid,uuid,integer,integer,numeric,numeric,timestamptz,timestamptz,integer,integer,integer,integer)','EXECUTE')
 OR has_function_privilege('anon','public.record_card_review_v2(uuid,uuid,integer,integer,numeric,numeric,timestamptz,timestamptz,integer,integer,integer,integer)','EXECUTE')
 OR NOT has_function_privilege('service_role','public.record_card_review_v2(uuid,uuid,integer,integer,numeric,numeric,timestamptz,timestamptz,integer,integer,integer,integer)','EXECUTE')
 OR has_function_privilege('service_role','public.record_card_review_atomic(uuid,uuid,int,numeric,numeric,timestamptz,timestamptz,int,int,int,int,numeric,numeric,timestamptz,timestamptz)','EXECUTE')
 THEN RAISE EXCEPTION 'RPC privileges'; END IF;
 INSERT INTO auth.users(instance_id,id,aud,role,email,encrypted_password,created_at,updated_at,raw_user_meta_data)
 VALUES('00000000-0000-0000-0000-000000000000',u,'authenticated','authenticated',u::text||'@example.invalid','hash',t,t,'{"full_name":"FSRS synthetic"}');
 INSERT INTO public.vocab_entries(id,user_id,word,lemma,meaning,context_sentence) VALUES(v,u,'fsrs fixture','fsrs fixture','fixture','fixture');
 SELECT id INTO STRICT c FROM public.review_cards WHERE vocab_entry_id=v;
 UPDATE public.review_cards SET due=t-interval '1 minute' WHERE id=c;
 r:=public.record_card_review_v2(c,gen_random_uuid(),0,1,2,5,t+interval '10 minutes',t,1,0,1,3);
 IF r->>'error' IS DISTINCT FROM 'NOT_FOUND' THEN RAISE EXCEPTION 'owner %',r; END IF;
 r:=public.record_card_review_v2(c,u,0,1,2,5,t+interval '10 minutes',t,1,0,1,3);
 IF r->>'success' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'first %',r; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.review_cards WHERE id=c AND learning_steps=1 AND reps=1 AND state=1) THEN RAISE EXCEPTION 'step not persisted'; END IF;
 r:=public.record_card_review_v2(c,u,0,1,2,5,t+interval '10 minutes',t,1,0,1,3);
 IF r->>'error' IS DISTINCT FROM 'STALE_CARD' THEN RAISE EXCEPTION 'duplicate %',r; END IF;
 r:=public.record_card_review_v2(c,u,1,2,4,5,t+interval '2 days',t+interval '1 second',2,0,0,3);
 IF r->>'error' IS DISTINCT FROM 'NOT_DUE' THEN RAISE EXCEPTION 'early %',r; END IF;
 SELECT count(*) INTO n FROM public.card_reviews WHERE card_id=c;
 IF n<>1 THEN RAISE EXCEPTION 'duplicate log %',n; END IF;
 -- Simulate elapsed time solely on synthetic row, not real learner cards.
 UPDATE public.review_cards SET due=t-interval '1 second',last_review=t-interval '11 minutes' WHERE id=c;
 r:=public.record_card_review_v2(c,u,1,2,4,5,t+interval '2 days',t,2,0,0,3);
 IF r->>'success' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'second %',r; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.review_cards WHERE id=c AND learning_steps=0 AND reps=2 AND state=2) THEN RAISE EXCEPTION 'graduation persistence'; END IF;
 SELECT count(*) INTO n FROM public.card_reviews WHERE card_id=c;
 IF n<>2 THEN RAISE EXCEPTION 'expected 2 logs, got %',n; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.card_reviews WHERE card_id=c AND state_before=1 AND rating=3) THEN RAISE EXCEPTION 'actual before-state missing'; END IF;
 RAISE NOTICE 'FSRS SQL contract PASS: ownership, grants, first review, stale CAS, due guard, graduation, history';
END $$;
SELECT pass('FSRS v2 SQL contract: ownership, privileges, persistence, stale requests, due guard and history');
SELECT * FROM finish();
ROLLBACK;

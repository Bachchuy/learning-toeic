-- LOCAL synthetic benchmark only. No reads/writes to application tables.
-- Run via local Supabase container; temp tables and indexes vanish on rollback.
BEGIN;
CREATE TEMP TABLE rc_attempts(
  id bigint PRIMARY KEY,user_id uuid NOT NULL,tag_id integer NOT NULL,
  answered_at timestamptz NOT NULL,is_correct boolean NOT NULL
);
INSERT INTO rc_attempts
SELECT i,md5(((i-1)/5000)::text)::uuid,1+((i-1)%16),
       timestamptz '2026-12-11 00:00:00+00' - (i%5000)*interval '1 minute',
       (i%7)<5
FROM generate_series(1,100000) i;
CREATE INDEX ON rc_attempts(user_id,answered_at DESC);
CREATE INDEX ON rc_attempts(user_id,tag_id);
ANALYZE rc_attempts;

-- Model existing per-topic API logic (count + latest 20, exact correct count).
CREATE TEMP TABLE rc_baseline(tag integer,n bigint,c bigint,wn bigint,wc bigint);
CREATE TEMP TABLE rc_aggregate(LIKE rc_baseline);
DO $$
DECLARE t integer; u uuid:=md5('0')::uuid; st timestamptz;
BEGIN
  st:=clock_timestamp();
  FOR t IN 1..16 LOOP
    INSERT INTO rc_baseline
    SELECT t,(SELECT count(*) FROM rc_attempts WHERE user_id=u AND tag_id=t),
      (SELECT count(*) FROM rc_attempts WHERE user_id=u AND tag_id=t AND is_correct),
      count(*),count(*) FILTER(WHERE is_correct)
      FROM (SELECT is_correct FROM rc_attempts WHERE user_id=u AND tag_id=t ORDER BY answered_at DESC,id DESC LIMIT 20) r;
  END LOOP;
  RAISE NOTICE 'Per-tag SQL reference elapsed ms (one warm-up run): %',round(extract(epoch FROM clock_timestamp()-st)*1000,3);
END $$;
INSERT INTO rc_aggregate
WITH ranked AS (
 SELECT tag_id,is_correct,row_number() OVER(PARTITION BY tag_id ORDER BY answered_at DESC,id DESC) AS rn
 FROM rc_attempts WHERE user_id=md5('0')::uuid
)
SELECT tag_id,count(*),count(*) FILTER(WHERE is_correct),count(*) FILTER(WHERE rn<=20),
 count(*) FILTER(WHERE rn<=20 AND is_correct)
FROM ranked GROUP BY tag_id;
SELECT count(*) AS parity_difference_rows FROM (
 (SELECT * FROM rc_baseline EXCEPT SELECT * FROM rc_aggregate)
 UNION ALL (SELECT * FROM rc_aggregate EXCEPT SELECT * FROM rc_baseline)
) d;
DO $$
DECLARE t integer; r integer; u uuid:=md5('0')::uuid; st timestamptz; a bigint; b bigint; c bigint; d bigint;
  base_times numeric[]:='{}'; aggregate_times numeric[]:='{}';
BEGIN
 FOR r IN 1..7 LOOP
  st:=clock_timestamp();
  FOR t IN 1..16 LOOP
   SELECT count(*) INTO a FROM rc_attempts WHERE user_id=u AND tag_id=t;
   SELECT count(*) INTO b FROM rc_attempts WHERE user_id=u AND tag_id=t AND is_correct;
   SELECT count(*),count(*) FILTER(WHERE is_correct) INTO c,d FROM (
     SELECT is_correct FROM rc_attempts WHERE user_id=u AND tag_id=t ORDER BY answered_at DESC,id DESC LIMIT 20
   ) q;
  END LOOP;
  base_times:=array_append(base_times,extract(epoch FROM clock_timestamp()-st)*1000);
  st:=clock_timestamp();
  PERFORM tag_id,count(*),count(*) FILTER(WHERE is_correct),
    count(*) FILTER(WHERE rn<=20),count(*) FILTER(WHERE rn<=20 AND is_correct)
  FROM (SELECT tag_id,is_correct,row_number() OVER(PARTITION BY tag_id ORDER BY answered_at DESC,id DESC) rn
        FROM rc_attempts WHERE user_id=u) q GROUP BY tag_id;
  aggregate_times:=array_append(aggregate_times,extract(epoch FROM clock_timestamp()-st)*1000);
 END LOOP;
 RAISE NOTICE 'Per-topic SQL model median ms: %',(SELECT round(percentile_cont(.5) WITHIN GROUP(ORDER BY x)::numeric,3) FROM unnest(base_times)x);
 RAISE NOTICE 'Aggregate SQL model median ms: %',(SELECT round(percentile_cont(.5) WITHIN GROUP(ORDER BY x)::numeric,3) FROM unnest(aggregate_times)x);
END $$;
EXPLAIN (ANALYZE,BUFFERS) WITH ranked AS (
 SELECT tag_id,is_correct,row_number() OVER(PARTITION BY tag_id ORDER BY answered_at DESC,id DESC) rn
 FROM rc_attempts WHERE user_id=md5('0')::uuid
) SELECT tag_id,count(*),count(*) FILTER(WHERE is_correct),count(*) FILTER(WHERE rn<=20),count(*) FILTER(WHERE rn<=20 AND is_correct) FROM ranked GROUP BY tag_id;
CREATE TEMP TABLE rc_reviews AS SELECT id,user_id,answered_at AS reviewed_at,md5(id::text)::uuid AS card_id FROM rc_attempts;
CREATE INDEX ON rc_reviews(card_id,reviewed_at DESC);
ANALYZE rc_reviews;
EXPLAIN (ANALYZE,BUFFERS) SELECT reviewed_at FROM rc_reviews WHERE user_id=md5('0')::uuid AND reviewed_at>=timestamptz '2026-12-07' ORDER BY reviewed_at,id;
CREATE INDEX ON rc_reviews(user_id,reviewed_at,id);
ANALYZE rc_reviews;
EXPLAIN (ANALYZE,BUFFERS) SELECT reviewed_at FROM rc_reviews WHERE user_id=md5('0')::uuid AND reviewed_at>=timestamptz '2026-12-07' ORDER BY reviewed_at,id;
ROLLBACK;

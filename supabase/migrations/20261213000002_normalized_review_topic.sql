-- Derived field only: preserve user-entered metadata and unify query/aggregation.
ALTER TABLE public.vocab_entries ADD COLUMN review_topic text GENERATED ALWAYS AS (
 CASE WHEN jsonb_typeof(metadata->'topic') = 'string'
 THEN coalesce(nullif(btrim(metadata->>'topic', ' ' || chr(9) || chr(10) || chr(11) || chr(12) || chr(13)), ''), 'Chung')
 ELSE 'Chung' END
) STORED;
CREATE INDEX idx_vocab_entries_user_review_topic ON public.vocab_entries(user_id, review_topic);

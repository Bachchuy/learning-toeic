-- V04A-P0: preserve learning steps and make each scheduled review a single CAS transaction.
-- Legacy steps are unknown: initialize to zero, keep existing due/state/history intact.
ALTER TABLE public.review_cards ADD COLUMN learning_steps integer NOT NULL DEFAULT 0 CHECK (learning_steps >= 0);

CREATE FUNCTION public.record_card_review_v2(
 p_card_id uuid, p_user_id uuid, p_expected_reps integer,
 p_new_state integer, p_new_stability numeric, p_new_difficulty numeric,
 p_new_due timestamptz, p_new_last_review timestamptz,
 p_new_reps integer, p_new_lapses integer, p_new_learning_steps integer, p_rating integer
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE c public.review_cards%ROWTYPE;
BEGIN
 IF p_rating IS NULL OR p_rating NOT BETWEEN 1 AND 4 OR p_expected_reps IS NULL
 OR p_new_reps IS DISTINCT FROM p_expected_reps+1 OR p_new_learning_steps IS NULL OR p_new_learning_steps < 0
 OR p_new_last_review IS NULL OR p_new_due IS NULL OR p_new_due <= p_new_last_review
 OR p_new_state IS NULL OR p_new_state NOT BETWEEN 0 AND 3
 THEN RETURN jsonb_build_object('success',false,'error','INVALID_REVIEW'); END IF;
 SELECT * INTO c FROM public.review_cards WHERE id=p_card_id AND user_id=p_user_id FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('success',false,'error','NOT_FOUND'); END IF;
 IF c.reps IS DISTINCT FROM p_expected_reps THEN RETURN jsonb_build_object('success',false,'error','STALE_CARD'); END IF;
 IF c.due > statement_timestamp() OR c.due > p_new_last_review
 OR (c.last_review IS NOT NULL AND p_new_last_review <= c.last_review)
 THEN RETURN jsonb_build_object('success',false,'error','NOT_DUE'); END IF;
 UPDATE public.review_cards SET state=p_new_state,stability=p_new_stability,difficulty=p_new_difficulty,
 due=p_new_due,last_review=p_new_last_review,reps=p_new_reps,lapses=p_new_lapses,learning_steps=p_new_learning_steps
 WHERE id=c.id;
 INSERT INTO public.card_reviews(card_id,user_id,rating,state_before,stability_before,difficulty_before,reviewed_at)
 VALUES(c.id,c.user_id,p_rating,c.state,c.stability,c.difficulty,p_new_last_review);
 RETURN jsonb_build_object('success',true,'next_due',p_new_due,'reps',p_new_reps);
END $$;
REVOKE ALL ON FUNCTION public.record_card_review_v2(uuid,uuid,integer,integer,numeric,numeric,timestamptz,timestamptz,integer,integer,integer,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_card_review_v2(uuid,uuid,integer,integer,numeric,numeric,timestamptz,timestamptz,integer,integer,integer,integer) TO service_role;
-- Fail closed on old app builds: coordinate migration and application release.
REVOKE ALL ON FUNCTION public.record_card_review_atomic(uuid,uuid,int,numeric,numeric,timestamptz,timestamptz,int,int,int,int,numeric,numeric,timestamptz,timestamptz) FROM PUBLIC,anon,authenticated,service_role;

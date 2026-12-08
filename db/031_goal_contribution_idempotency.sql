CREATE TABLE IF NOT EXISTS public.calendar_goal_contributions (
 user_id text NOT NULL CHECK(user_id IN ('owner','guest')),
 request_id uuid NOT NULL, goal_id uuid NOT NULL, amount_fen bigint NOT NULL CHECK(amount_fen BETWEEN 1 AND 100000000000),
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,request_id)
);
ALTER TABLE public.calendar_goal_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_goal_contributions FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT ON public.calendar_goal_contributions TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_goal_contributions' AND policyname='own_goal_contributions') THEN CREATE POLICY own_goal_contributions ON public.calendar_goal_contributions TO calendar_entry_runtime USING(user_id=current_setting('app.calendar_user',true)) WITH CHECK(user_id=current_setting('app.calendar_user',true)); END IF; END $$;
CREATE OR REPLACE FUNCTION public.calendar_add_contribution(u text,r uuid,g uuid,a bigint) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE prior public.calendar_goal_contributions%ROWTYPE; goal public.calendar_entries%ROWTYPE; saved bigint; target bigint;
BEGIN
 IF u IS DISTINCT FROM current_setting('app.calendar_user',true) THEN RAISE EXCEPTION 'unauthorized'; END IF;
 IF a IS NULL OR a<1 OR a>100000000000 THEN RETURN jsonb_build_object('ok',false,'code','invalid'); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('timebox:contribution:'||u,0));
 SELECT * INTO prior FROM public.calendar_goal_contributions WHERE user_id=u AND request_id=r;
 IF FOUND THEN
  IF prior.goal_id<>g OR prior.amount_fen<>a THEN RETURN jsonb_build_object('ok',false,'code','request_conflict'); END IF;
  SELECT * INTO goal FROM public.calendar_entries WHERE user_id=u AND id=g AND kind='goal';
  RETURN jsonb_build_object('ok',true,'duplicate',true,'entry',CASE WHEN goal.id IS NULL THEN NULL ELSE to_jsonb(goal)-'user_id' END);
 END IF;
 SELECT * INTO goal FROM public.calendar_entries WHERE user_id=u AND id=g AND kind='goal' FOR UPDATE;
 IF NOT FOUND OR NOT COALESCE(goal.payload->>'amountFen' ~ '^[0-9]{1,12}$',false) THEN RETURN jsonb_build_object('ok',false,'code','not_found'); END IF;
 target:=(goal.payload->>'amountFen')::bigint;
 saved:=CASE WHEN goal.payload->>'savedFen' ~ '^[0-9]{1,12}$' THEN (goal.payload->>'savedFen')::bigint WHEN goal.payload->>'done'='true' THEN target ELSE 0 END;
 IF saved+a>100000000000 THEN RETURN jsonb_build_object('ok',false,'code','limit'); END IF;
 UPDATE public.calendar_entries SET payload=payload||jsonb_build_object('savedFen',saved+a,'done',saved+a>=target) WHERE user_id=u AND id=g RETURNING * INTO goal;
 INSERT INTO public.calendar_goal_contributions(user_id,request_id,goal_id,amount_fen) VALUES(u,r,g,a);
 RETURN jsonb_build_object('ok',true,'duplicate',false,'entry',to_jsonb(goal)-'user_id');
END $$;
REVOKE ALL ON FUNCTION public.calendar_add_contribution(text,uuid,uuid,bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_add_contribution(text,uuid,uuid,bigint) TO calendar_entry_runtime;

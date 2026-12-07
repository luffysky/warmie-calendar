CREATE TABLE IF NOT EXISTS public.calendar_pet_state(user_id text PRIMARY KEY CHECK(user_id IN ('owner','guest')),config jsonb NOT NULL CHECK(jsonb_typeof(config)='object'),revision integer NOT NULL DEFAULT 1 CHECK(revision>0),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.calendar_pet_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_state FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.calendar_pet_state TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_pet_state' AND policyname='own_pet_state') THEN CREATE POLICY own_pet_state ON public.calendar_pet_state TO calendar_entry_runtime USING(user_id=current_setting('app.calendar_user',true)) WITH CHECK(user_id=current_setting('app.calendar_user',true)); END IF; END $$;

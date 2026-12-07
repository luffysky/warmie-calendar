CREATE TABLE IF NOT EXISTS public.calendar_daily_preferences (user_id text PRIMARY KEY CHECK(user_id IN ('owner','guest')),water_goal integer NOT NULL CHECK(water_goal BETWEEN 100 AND 10000),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.calendar_daily_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_daily_preferences FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.calendar_daily_preferences TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_daily_preferences' AND policyname='own_daily_preferences') THEN CREATE POLICY own_daily_preferences ON public.calendar_daily_preferences FOR ALL TO calendar_entry_runtime USING (user_id=current_setting('app.calendar_user',true)) WITH CHECK (user_id=current_setting('app.calendar_user',true)); END IF; END $$;

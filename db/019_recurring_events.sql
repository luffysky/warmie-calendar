CREATE TABLE IF NOT EXISTS public.calendar_recurring_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id text NOT NULL CHECK(user_id IN ('owner','guest')),payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object'),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.calendar_recurring_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_recurring_events FORCE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS calendar_recurring_events_user_idx ON public.calendar_recurring_events(user_id,created_at DESC);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.calendar_recurring_events TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_recurring_events' AND policyname='calendar_recurring_events_own') THEN CREATE POLICY calendar_recurring_events_own ON public.calendar_recurring_events FOR ALL TO calendar_entry_runtime USING (user_id=current_setting('app.calendar_user',true)) WITH CHECK (user_id=current_setting('app.calendar_user',true)); END IF; END $$;

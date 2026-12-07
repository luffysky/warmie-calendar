CREATE TABLE IF NOT EXISTS public.calendar_daily_tools (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id text NOT NULL CHECK(user_id IN ('owner','guest')),kind text NOT NULL CHECK(kind IN ('focus','sleep','water','anniversary','sticky')),day date NOT NULL,payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object'),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.calendar_daily_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_daily_tools FORCE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS calendar_daily_tools_user_kind_day_idx ON public.calendar_daily_tools(user_id,kind,day DESC,created_at DESC);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.calendar_daily_tools TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_daily_tools' AND policyname='calendar_daily_tools_own') THEN CREATE POLICY calendar_daily_tools_own ON public.calendar_daily_tools FOR ALL TO calendar_entry_runtime USING (user_id=current_setting('app.calendar_user',true)) WITH CHECK (user_id=current_setting('app.calendar_user',true)); END IF; END $$;

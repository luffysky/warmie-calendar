CREATE TABLE IF NOT EXISTS public.calendar_life_tools (
id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id text NOT NULL CHECK(user_id IN ('owner','guest')),kind text NOT NULL CHECK(kind IN ('subscription','bill','budget','repayment','wishlist')),payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object'),created_at timestamptz NOT NULL DEFAULT now(),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.calendar_life_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_life_tools FORCE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS calendar_life_tools_owner_kind_idx ON public.calendar_life_tools(user_id,kind,created_at DESC);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.calendar_life_tools TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_life_tools' AND policyname='calendar_life_tools_own') THEN CREATE POLICY calendar_life_tools_own ON public.calendar_life_tools FOR ALL TO calendar_entry_runtime USING (user_id=current_setting('app.calendar_user',true)) WITH CHECK (user_id=current_setting('app.calendar_user',true)); END IF; END $$;

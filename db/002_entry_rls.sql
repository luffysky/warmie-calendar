-- Run as the dedicated database owner. This role cannot log in or bypass RLS.
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='calendar_entry_runtime') THEN CREATE ROLE calendar_entry_runtime NOLOGIN NOBYPASSRLS; END IF; END $$;
GRANT calendar_entry_runtime TO CURRENT_USER;
GRANT USAGE ON SCHEMA public TO calendar_entry_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.calendar_entries TO calendar_entry_runtime;
ALTER TABLE public.calendar_entries ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_entries' AND policyname='calendar_own_entries') THEN CREATE POLICY calendar_own_entries ON public.calendar_entries TO calendar_entry_runtime USING (user_id = current_setting('app.calendar_user',true)) WITH CHECK (user_id = current_setting('app.calendar_user',true)); END IF; END $$;

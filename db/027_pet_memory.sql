CREATE TABLE IF NOT EXISTS public.calendar_pet_memory (
 user_id text NOT NULL CHECK(user_id IN ('owner','guest')),
 id uuid NOT NULL,
 action text NOT NULL CHECK(action IN ('feed','pet','play','sleep','watch','walk','peek','stretch','groom','journal','finance','music','celebrate','hide')),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,id)
);
CREATE INDEX IF NOT EXISTS calendar_pet_memory_recent ON public.calendar_pet_memory(user_id,created_at DESC);
ALTER TABLE public.calendar_pet_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_memory FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.calendar_pet_memory TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_pet_memory' AND policyname='own_memory') THEN CREATE POLICY own_memory ON public.calendar_pet_memory TO calendar_entry_runtime USING(user_id=current_setting('app.calendar_user',true)) WITH CHECK(user_id=current_setting('app.calendar_user',true)); END IF; END $$;

CREATE TABLE IF NOT EXISTS public.calendar_push_keys(id integer PRIMARY KEY CHECK(id=1),public_key text NOT NULL,private_key text NOT NULL);
CREATE TABLE IF NOT EXISTS public.calendar_push_devices(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id text NOT NULL CHECK(user_id IN ('owner','guest')),endpoint_hash text NOT NULL UNIQUE,subscription jsonb NOT NULL,session_hash text NOT NULL,enabled boolean NOT NULL DEFAULT true,created_at timestamptz NOT NULL DEFAULT now(),last_test_at timestamptz);
CREATE TABLE IF NOT EXISTS public.calendar_push_deliveries(device_id uuid NOT NULL REFERENCES public.calendar_push_devices(id),entry_id uuid NOT NULL,day date NOT NULL,remind_at text NOT NULL,claimed_at timestamptz NOT NULL DEFAULT now(),state text NOT NULL DEFAULT 'claimed' CHECK(state IN ('claimed','sent','failed')),PRIMARY KEY(device_id,entry_id,day,remind_at));
ALTER TABLE public.calendar_push_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_push_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_push_deliveries ENABLE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.calendar_push_devices TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_push_devices' AND policyname='own_push_device') THEN CREATE POLICY own_push_device ON public.calendar_push_devices TO calendar_entry_runtime USING(user_id=current_setting('app.calendar_user',true)) WITH CHECK(user_id=current_setting('app.calendar_user',true)); END IF; END $$;
CREATE INDEX IF NOT EXISTS calendar_push_active ON public.calendar_push_devices(user_id,session_hash) WHERE enabled;

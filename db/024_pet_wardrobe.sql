CREATE TABLE IF NOT EXISTS public.calendar_pet_wardrobe (user_id text PRIMARY KEY CHECK(user_id IN ('owner','guest')),config jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(config)='object'),updated_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.calendar_pet_wardrobe ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_wardrobe FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.calendar_pet_wardrobe TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_pet_wardrobe' AND policyname='own_wardrobe') THEN CREATE POLICY own_wardrobe ON public.calendar_pet_wardrobe FOR ALL TO calendar_entry_runtime USING (user_id=current_setting('app.calendar_user',true)) WITH CHECK (user_id=current_setting('app.calendar_user',true)); END IF; END $$;

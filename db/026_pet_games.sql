CREATE TABLE IF NOT EXISTS public.calendar_pet_games (id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id text NOT NULL CHECK(user_id IN ('owner','guest')),game text NOT NULL CHECK(game IN ('yarn','feather','treasure')),day date NOT NULL,challenge jsonb NOT NULL CHECK(jsonb_typeof(challenge)='array'),score integer CHECK(score BETWEEN 0 AND 6),created_at timestamptz NOT NULL DEFAULT now(),finished_at timestamptz, CHECK((score IS NULL)=(finished_at IS NULL)));
ALTER TABLE public.calendar_pet_games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_games FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.calendar_pet_games TO calendar_entry_runtime;
CREATE INDEX IF NOT EXISTS calendar_pet_games_user_day ON public.calendar_pet_games(user_id,day,game);
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_pet_games' AND policyname='own_games') THEN CREATE POLICY own_games ON public.calendar_pet_games FOR ALL TO calendar_entry_runtime USING (user_id=current_setting('app.calendar_user',true)) WITH CHECK (user_id=current_setting('app.calendar_user',true)); END IF; END $$;

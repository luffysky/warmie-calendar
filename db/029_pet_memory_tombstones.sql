ALTER TABLE public.calendar_pet_memory ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
CREATE INDEX IF NOT EXISTS calendar_pet_memory_active ON public.calendar_pet_memory(user_id,created_at DESC) WHERE deleted_at IS NULL;

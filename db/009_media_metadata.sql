ALTER TABLE public.calendar_media ADD COLUMN IF NOT EXISTS artist text, ADD COLUMN IF NOT EXISTS album text, ADD COLUMN IF NOT EXISTS timed_text text;
CREATE INDEX IF NOT EXISTS calendar_media_recent_idx ON public.calendar_media(created_at DESC,id DESC);
CREATE INDEX IF NOT EXISTS calendar_media_kind_recent_idx ON public.calendar_media(kind,created_at DESC,id DESC);

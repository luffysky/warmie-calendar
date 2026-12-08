-- Complete FORCE RLS for existing protected tables; do not change policy semantics.
-- System-only accounts, sessions, login limits remain outside this migration.
ALTER TABLE public.calendar_entries FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_layout_presets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_layouts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_letter_drafts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_media FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_ai_usage FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_diary FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_playback_history FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_player_prefs FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_push_deliveries FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_push_devices FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_push_keys FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_quote_favorites FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_quote_overrides FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_quotes FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_surprises FORCE ROW LEVEL SECURITY;

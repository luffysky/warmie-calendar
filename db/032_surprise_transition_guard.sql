-- Keep existing HTTP routes compatible while enforcing letter transitions in PostgreSQL.
CREATE OR REPLACE FUNCTION public.calendar_guard_surprise_update() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE u text:=current_setting('app.calendar_user',true);
BEGIN
 IF current_user <> 'calendar_entry_runtime' THEN RETURN NEW; END IF;
 IF NEW.id IS DISTINCT FROM OLD.id OR NEW.sender_id IS DISTINCT FROM OLD.sender_id OR NEW.recipient_id IS DISTINCT FROM OLD.recipient_id OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN RAISE EXCEPTION 'immutable letter identity' USING ERRCODE='42501'; END IF;
 IF u=OLD.recipient_id AND OLD.unlock_at<=now() AND OLD.cancelled_at IS NULL THEN
  IF (to_jsonb(NEW)-'opened_at') IS DISTINCT FROM (to_jsonb(OLD)-'opened_at') OR NEW.opened_at IS DISTINCT FROM COALESCE(OLD.opened_at,now()) THEN RAISE EXCEPTION 'recipient may only open letter' USING ERRCODE='42501'; END IF;
 ELSIF u=OLD.sender_id AND OLD.unlock_at>now() AND OLD.cancelled_at IS NULL AND OLD.opened_at IS NULL THEN
  IF NEW.opened_at IS NOT NULL OR NEW.revision IS DISTINCT FROM OLD.revision+1 THEN RAISE EXCEPTION 'invalid sender transition' USING ERRCODE='42501'; END IF;
  IF NEW.cancelled_at IS NOT NULL THEN
   IF NEW.cancelled_at IS DISTINCT FROM now() OR (to_jsonb(NEW)-ARRAY['cancelled_at','revision']) IS DISTINCT FROM (to_jsonb(OLD)-ARRAY['cancelled_at','revision']) THEN RAISE EXCEPTION 'invalid cancellation' USING ERRCODE='42501'; END IF;
  ELSIF NEW.unlock_at<=now() THEN RAISE EXCEPTION 'unlock must remain in future' USING ERRCODE='42501'; END IF;
 ELSE RAISE EXCEPTION 'letter transition forbidden' USING ERRCODE='42501';
 END IF;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.calendar_guard_surprise_update() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_guard_surprise_update() TO calendar_entry_runtime;
CREATE OR REPLACE TRIGGER calendar_surprise_update_guard BEFORE UPDATE ON public.calendar_surprises FOR EACH ROW EXECUTE FUNCTION public.calendar_guard_surprise_update();
REVOKE UPDATE ON public.calendar_surprises FROM calendar_entry_runtime;
GRANT UPDATE(kind,title,body,unlock_at,paper_style,revision,opened_at,cancelled_at) ON public.calendar_surprises TO calendar_entry_runtime;

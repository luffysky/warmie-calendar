CREATE TABLE IF NOT EXISTS public.calendar_pet_memory_epoch(user_id text PRIMARY KEY CHECK(user_id IN ('owner','guest')),epoch integer NOT NULL DEFAULT 0 CHECK(epoch>=0));
CREATE TABLE IF NOT EXISTS public.calendar_pet_memory_reset_requests(user_id text NOT NULL CHECK(user_id IN ('owner','guest')),id uuid NOT NULL,epoch integer NOT NULL,PRIMARY KEY(user_id,id));
ALTER TABLE public.calendar_pet_memory_epoch ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_memory_epoch FORCE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_memory_reset_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_pet_memory_reset_requests FORCE ROW LEVEL SECURITY;
GRANT SELECT,INSERT,UPDATE ON public.calendar_pet_memory_epoch TO calendar_entry_runtime;
GRANT SELECT,INSERT ON public.calendar_pet_memory_reset_requests TO calendar_entry_runtime;
DO $$ BEGIN IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_pet_memory_epoch' AND policyname='own_memory_epoch') THEN CREATE POLICY own_memory_epoch ON public.calendar_pet_memory_epoch TO calendar_entry_runtime USING(user_id=current_setting('app.calendar_user',true)) WITH CHECK(user_id=current_setting('app.calendar_user',true)); END IF; IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_pet_memory_reset_requests' AND policyname='own_memory_reset') THEN CREATE POLICY own_memory_reset ON public.calendar_pet_memory_reset_requests TO calendar_entry_runtime USING(user_id=current_setting('app.calendar_user',true)) WITH CHECK(user_id=current_setting('app.calendar_user',true)); END IF; END $$;
CREATE OR REPLACE FUNCTION public.calendar_memory_apply(u text,e integer,op text,p jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v integer; prior integer; rid uuid;
BEGIN
 IF u IS DISTINCT FROM current_setting('app.calendar_user',true) THEN RAISE EXCEPTION 'unauthorized'; END IF;
 INSERT INTO public.calendar_pet_memory_epoch(user_id) VALUES(u) ON CONFLICT DO NOTHING;
 SELECT epoch INTO v FROM public.calendar_pet_memory_epoch WHERE user_id=u FOR UPDATE;
 IF op='reset' THEN
  rid=(p->>'requestId')::uuid;
  SELECT epoch INTO prior FROM public.calendar_pet_memory_reset_requests WHERE user_id=u AND id=rid;
  IF FOUND THEN RETURN jsonb_build_object('ok',true,'epoch',v,'resetEpoch',prior); END IF;
 END IF;
 IF e IS DISTINCT FROM v THEN RETURN jsonb_build_object('ok',false,'epoch',v); END IF;
 IF op='append' THEN
  INSERT INTO public.calendar_pet_memory(user_id,id,action) SELECT u,x.id,x.action FROM jsonb_to_recordset(p->'events') AS x(id uuid,action text) ON CONFLICT(user_id,id) DO NOTHING;
 ELSIF op='edit' THEN
  UPDATE public.calendar_pet_memory SET action=p->>'action' WHERE user_id=u AND id=(p->>'id')::uuid AND deleted_at IS NULL;
 ELSIF op='delete' THEN
  INSERT INTO public.calendar_pet_memory(user_id,id,action,deleted_at) VALUES(u,(p->>'id')::uuid,'watch',now()) ON CONFLICT(user_id,id) DO UPDATE SET deleted_at=now(),action='watch';
 ELSIF op='reset' THEN
  UPDATE public.calendar_pet_memory_epoch SET epoch=epoch+1 WHERE user_id=u RETURNING epoch INTO v;
  UPDATE public.calendar_pet_memory SET deleted_at=now(),action='watch' WHERE user_id=u AND deleted_at IS NULL;
  INSERT INTO public.calendar_pet_memory_reset_requests(user_id,id,epoch) VALUES(u,rid,v);
  RETURN jsonb_build_object('ok',true,'epoch',v,'resetEpoch',v);
 ELSE RAISE EXCEPTION 'invalid operation';
 END IF;
 RETURN jsonb_build_object('ok',true,'epoch',v);
END $$;
REVOKE ALL ON FUNCTION public.calendar_memory_apply(text,integer,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_memory_apply(text,integer,text,jsonb) TO calendar_entry_runtime;

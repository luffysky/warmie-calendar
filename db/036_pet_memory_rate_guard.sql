-- Non-destructive per-account write budget. No historical memory deletion or cap.
ALTER TABLE public.calendar_pet_memory_epoch ADD COLUMN IF NOT EXISTS rate_window timestamptz, ADD COLUMN IF NOT EXISTS rate_requests integer NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS rate_events integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS calendar_pet_memory_action_active ON public.calendar_pet_memory(user_id,action) WHERE deleted_at IS NULL;
CREATE OR REPLACE FUNCTION public.calendar_memory_apply(u text,e integer,op text,p jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
DECLARE v integer; prior integer; rid uuid; n integer; minute_start timestamptz; used integer; event_used integer; requested integer:=0;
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
 IF op NOT IN ('append','edit','delete','reset') OR op IS NULL THEN RAISE EXCEPTION 'invalid operation'; END IF;
 IF op='append' THEN
  IF jsonb_typeof(p->'events') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'invalid events'; END IF;
  requested:=jsonb_array_length(p->'events');
  IF requested NOT BETWEEN 1 AND 30 THEN RAISE EXCEPTION 'invalid batch'; END IF;
 END IF;
 SELECT rate_window,rate_requests,rate_events INTO minute_start,used,event_used FROM public.calendar_pet_memory_epoch WHERE user_id=u;
 IF minute_start IS NULL OR minute_start<=now()-interval '1 minute' THEN minute_start:=now();used:=0;event_used:=0; END IF;
 IF used>=60 OR event_used+requested>600 THEN RETURN jsonb_build_object('ok',false,'epoch',v,'code','RATE_LIMITED','error','同步繁忙，稍后重试','retryAfter',60); END IF;
 UPDATE public.calendar_pet_memory_epoch SET rate_window=minute_start,rate_requests=used+1,rate_events=event_used+requested WHERE user_id=u;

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

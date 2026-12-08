-- Serialize admission checks using per-account transaction locks.
CREATE OR REPLACE FUNCTION public.calendar_create_layout_preset(u text,n text,c jsonb) RETURNS TABLE(id uuid,name text,updated_at timestamptz) LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF u IS DISTINCT FROM current_setting('app.calendar_user',true) THEN RAISE EXCEPTION 'unauthorized' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('timebox:layout-preset:'||u,0));
 IF (SELECT count(*) FROM public.calendar_layout_presets p WHERE p.user_id=u AND p.archived_at IS NULL)>=30 THEN RETURN; END IF;
 RETURN QUERY INSERT INTO public.calendar_layout_presets AS p(user_id,name,config) VALUES(u,n,c) RETURNING p.id,p.name,p.updated_at;
END $$;
CREATE OR REPLACE FUNCTION public.calendar_start_pet_game(u text,g text,d date,c jsonb) RETURNS TABLE(id uuid) LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF u IS DISTINCT FROM current_setting('app.calendar_user',true) THEN RAISE EXCEPTION 'unauthorized' USING ERRCODE='42501'; END IF;
 IF d IS DISTINCT FROM (now() AT TIME ZONE 'Asia/Shanghai')::date THEN RETURN; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('timebox:pet-games:'||u,0));
 IF (SELECT count(*) FROM public.calendar_pet_games p WHERE p.user_id=u AND p.day=d)>=60 THEN RETURN; END IF;
 RETURN QUERY INSERT INTO public.calendar_pet_games AS p(user_id,game,day,challenge) VALUES(u,g,d,c) RETURNING p.id;
END $$;
CREATE OR REPLACE FUNCTION public.calendar_register_push_device(u text,h text,s jsonb,sh text) RETURNS TABLE(id uuid) LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF u IS DISTINCT FROM current_setting('app.calendar_user',true) THEN RAISE EXCEPTION 'unauthorized' USING ERRCODE='42501'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('timebox:push-devices:'||u,0));
 IF NOT EXISTS(SELECT 1 FROM public.calendar_push_devices p WHERE p.user_id=u AND p.endpoint_hash=h AND p.enabled)
 AND (SELECT count(*) FROM public.calendar_push_devices p WHERE p.user_id=u AND p.enabled)>=20 THEN RETURN; END IF;
 RETURN QUERY INSERT INTO public.calendar_push_devices AS p(user_id,endpoint_hash,subscription,session_hash,enabled) VALUES(u,h,s,sh,true)
 ON CONFLICT(endpoint_hash) DO UPDATE SET subscription=excluded.subscription,session_hash=excluded.session_hash,enabled=true WHERE p.user_id=u RETURNING p.id;
END $$;
REVOKE ALL ON FUNCTION public.calendar_create_layout_preset(text,text,jsonb),public.calendar_start_pet_game(text,text,date,jsonb),public.calendar_register_push_device(text,text,jsonb,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_create_layout_preset(text,text,jsonb),public.calendar_start_pet_game(text,text,date,jsonb),public.calendar_register_push_device(text,text,jsonb,text) TO calendar_entry_runtime;

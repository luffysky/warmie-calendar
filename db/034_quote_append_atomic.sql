-- Reconstruct schema previously provisioned directly in production.
-- Run after 033 and before 034. No data changes or destructive statements.
CREATE TABLE IF NOT EXISTS public.calendar_quotes(seq integer PRIMARY KEY CHECK(seq BETWEEN 0 AND 36499),body text NOT NULL UNIQUE CHECK(char_length(body) BETWEEN 8 AND 180),category text NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS public.calendar_quote_overrides(day date PRIMARY KEY,body text NOT NULL CHECK(char_length(body) BETWEEN 1 AND 180));
ALTER TABLE public.calendar_quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calendar_quote_overrides ENABLE ROW LEVEL SECURITY;
GRANT SELECT,INSERT ON public.calendar_quotes TO calendar_entry_runtime;
GRANT SELECT,INSERT,UPDATE ON public.calendar_quote_overrides TO calendar_entry_runtime;
DO $$ BEGIN
IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_quotes' AND policyname='quote_add') THEN CREATE POLICY quote_add ON public.calendar_quotes FOR INSERT TO calendar_entry_runtime WITH CHECK(current_setting('app.calendar_user',true)='owner'); END IF;
IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_quotes' AND policyname='quote_read') THEN CREATE POLICY quote_read ON public.calendar_quotes FOR SELECT TO calendar_entry_runtime USING(current_setting('app.calendar_user',true) IN ('owner','guest')); END IF;
IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_quote_overrides' AND policyname='quote_override_add') THEN CREATE POLICY quote_override_add ON public.calendar_quote_overrides FOR INSERT TO calendar_entry_runtime WITH CHECK(current_setting('app.calendar_user',true)='owner'); END IF;
IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_quote_overrides' AND policyname='quote_override_edit') THEN CREATE POLICY quote_override_edit ON public.calendar_quote_overrides FOR UPDATE TO calendar_entry_runtime USING(current_setting('app.calendar_user',true)='owner') WITH CHECK(current_setting('app.calendar_user',true)='owner'); END IF;
IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='calendar_quote_overrides' AND policyname='quote_override_read') THEN CREATE POLICY quote_override_read ON public.calendar_quote_overrides FOR SELECT TO calendar_entry_runtime USING(current_setting('app.calendar_user',true)='owner' OR (current_setting('app.calendar_user',true)='guest' AND day<=(now() AT TIME ZONE 'Asia/Shanghai')::date)); END IF;
END $$;
ALTER TABLE public.calendar_media ADD COLUMN IF NOT EXISTS cover_id uuid REFERENCES public.calendar_media(id) ON DELETE SET NULL;

-- Serialize sequence allocation and deduplicate with a single database normalization rule.
CREATE OR REPLACE FUNCTION public.calendar_quote_key(s text) RETURNS text LANGUAGE sql IMMUTABLE STRICT SET search_path=pg_catalog,public AS $$ SELECT regexp_replace(lower(normalize(s,NFKC)),'[[:punct:][:space:]，。！？、；：“”‘’（）·…—]','','g') $$;
CREATE OR REPLACE FUNCTION public.calendar_append_quotes(u text,items jsonb) RETURNS TABLE(seq integer) LANGUAGE plpgsql SECURITY INVOKER SET search_path=pg_catalog,public AS $$
BEGIN
 IF u IS DISTINCT FROM 'owner' OR u IS DISTINCT FROM current_setting('app.calendar_user',true) THEN RAISE EXCEPTION 'unauthorized' USING ERRCODE='42501'; END IF;
 IF jsonb_typeof(items) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'invalid batch'; END IF;
 IF jsonb_array_length(items) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'invalid batch'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('timebox:quote-append',0));
 RETURN QUERY WITH incoming AS (
 SELECT value->>'body' AS body,value->>'category' AS category,ordinality,public.calendar_quote_key(value->>'body') AS k
 FROM jsonb_array_elements(items) WITH ORDINALITY
 ), unique_items AS (
 SELECT DISTINCT ON(k) * FROM incoming WHERE k<>'' ORDER BY k,ordinality
 ), fresh AS (
 SELECT i.* FROM unique_items i WHERE NOT EXISTS(SELECT 1 FROM public.calendar_quotes q WHERE public.calendar_quote_key(q.body)=i.k)
 ), numbered AS (
 SELECT body,category,coalesce((SELECT max(q.seq)+1 FROM public.calendar_quotes q),0)+row_number() OVER(ORDER BY ordinality)-1 AS next_seq FROM fresh
 ) INSERT INTO public.calendar_quotes AS q(seq,body,category) SELECT next_seq,body,category FROM numbered WHERE next_seq<36500 RETURNING q.seq;
END $$;
REVOKE ALL ON FUNCTION public.calendar_append_quotes(text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.calendar_append_quotes(text,jsonb) TO calendar_entry_runtime;
CREATE INDEX IF NOT EXISTS calendar_quotes_normalized_idx ON public.calendar_quotes(public.calendar_quote_key(body));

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

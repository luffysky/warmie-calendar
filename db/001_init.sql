CREATE TABLE IF NOT EXISTS calendar_sessions (token_hash text PRIMARY KEY, user_id text NOT NULL CHECK(user_id IN ('owner','guest')), expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS calendar_sessions_expiry ON calendar_sessions(expires_at);
CREATE TABLE IF NOT EXISTS calendar_login_limits (account text PRIMARY KEY, attempts integer NOT NULL, window_start timestamptz NOT NULL);
-- Separate application data by user. Runtime authorization must scope every query.
CREATE TABLE IF NOT EXISTS calendar_entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL CHECK(user_id IN ('owner','guest')), day date NOT NULL, kind text NOT NULL CHECK(kind IN ('event','todo','journal','mood','habit','expense','income','goal')), payload jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX IF NOT EXISTS calendar_entries_user_day ON calendar_entries(user_id,day);

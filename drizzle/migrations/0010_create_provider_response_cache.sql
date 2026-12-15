CREATE TABLE public.provider_response_cache (
  cache_key text PRIMARY KEY,
  payload jsonb NOT NULL,
  status integer NOT NULL DEFAULT 200,
  expires_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX provider_response_cache_expires_at_idx ON public.provider_response_cache (expires_at);
REVOKE ALL ON public.provider_response_cache FROM anon, authenticated;
GRANT ALL ON public.provider_response_cache TO service_role;
ALTER TABLE public.provider_response_cache ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.provider_response_cache IS 'Server-only cache of paid provider responses (Mapbox routes, AgentIntel figures). No policies: reachable by service_role only.';
// Server-only persistent cache for paid provider responses (Mapbox routes,
// AgentIntel figures). Backed by public.provider_response_cache, which has no
// policies and is reachable only with the service role. Every call fails soft:
// a cache outage must never break the page, it only costs one provider call.
const TABLE = "provider_response_cache";

function config() {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  return url && key ? { url, key } : null;
}

function headers(key: string, extra: Record<string, string> = {}) {
  return { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", ...extra };
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export interface CachedResponse { payload: unknown; status: number; at: number; expiresAt: number }

export async function providerCacheRead(cacheKey: string): Promise<CachedResponse | null> {
  const c = config();
  if (!c) return null;
  try {
    const query = new URLSearchParams({ cache_key: `eq.${cacheKey}`, select: "payload,status,expires_at,updated_at", limit: "1" });
    const res = await fetch(`${c.url}/rest/v1/${TABLE}?${query}`, { headers: headers(c.key), signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const row = (await res.json())?.[0];
    if (!row) return null;
    const expiresAt = Date.parse(row.expires_at);
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return null;
    return { payload: row.payload, status: row.status, at: Date.parse(row.updated_at), expiresAt };
  } catch {
    return null;
  }
}

export async function providerCacheWrite(cacheKey: string, payload: unknown, status: number, ttlMs: number): Promise<void> {
  const c = config();
  if (!c) return;
  try {
    const now = Date.now();
    await fetch(`${c.url}/rest/v1/${TABLE}?on_conflict=cache_key`, {
      method: "POST",
      headers: headers(c.key, { Prefer: "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify({ cache_key: cacheKey, payload, status, expires_at: new Date(now + ttlMs).toISOString(), updated_at: new Date(now).toISOString() }),
      signal: AbortSignal.timeout(4000),
    });
    // Writes are rare, so clearing expired rows here keeps the table small.
    await fetch(`${c.url}/rest/v1/${TABLE}?expires_at=lt.${encodeURIComponent(new Date(now).toISOString())}`, {
      method: "DELETE", headers: headers(c.key, { Prefer: "return=minimal" }), signal: AbortSignal.timeout(4000),
    });
  } catch {
    /* cache is best effort */
  }
}

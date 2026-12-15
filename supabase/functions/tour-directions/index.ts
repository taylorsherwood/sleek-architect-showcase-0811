import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";
import { providerCacheRead, providerCacheWrite, sha256Hex } from "../_shared/providerCache.ts";

// A route is requested from Mapbox once per tour revision: the saved copy is
// keyed by tour and reused until its stops change, so public tour pages cannot
// be used to run up paid map requests.
const ROUTE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const schema = z.object({ tourId: z.string().uuid() }).strict();
const cache = new Map<string, { expires: number; value: unknown }>();
const headers = { ...corsHeaders, "Content-Type": "application/json" };
const respond = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status, headers });
const gateway = "https://connector-gateway.lovable.dev/mapbox";

async function mapbox(path: string, query: Record<string, string>) {
  const key = Deno.env.get("LOVABLE_API_KEY"), connectionKey = Deno.env.get("MAPBOX_API_KEY");
  if (!key || !connectionKey) throw new Error("Mapbox is not connected");
  const url = new URL(`${gateway}${path}`);
  url.search = new URLSearchParams(query).toString();
  const response = await fetch(url, { headers: { Authorization: `Bearer ${key}`, "X-Connection-Api-Key": connectionKey }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    const details = await response.text();
    throw { status: response.status, details };
  }
  return await response.json();
}
async function locate(address: string) {
  if (!address.trim()) return null;
  const result = await mapbox(`/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json`, { limit: "1", country: "us", proximity: "-97.7431,30.2672" });
  const point = result.features?.[0]?.center;
  return Array.isArray(point) && point.length === 2 ? { lng: point[0], lat: point[1] } : null;
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return respond({ error: "A valid tour ID is required" }, 400);
    const url = Deno.env.get("SUPABASE_URL")!, key = Deno.env.get("SUPABASE_ANON_KEY")!;
    const publicClient = createClient(url, key, { auth: { persistSession: false } });
    const authorization = req.headers.get("Authorization");
    let db = publicClient;
    if (authorization?.startsWith("Bearer ")) {
      const { data } = await publicClient.auth.getUser(authorization.slice(7));
      if (data.user) db = createClient(url, key, { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } });
    }
    // RLS permits public published tours and admin drafts. Never accept arbitrary coordinates or addresses.
    const { data: tour, error } = await db.from("tours").select("id,archived").eq("id", parsed.data.tourId).maybeSingle();
    if (error || !tour || tour.archived) return respond({ error: "Tour not available" }, 404);
    const { data: rows, error: stopsError } = await db.from("tour_stops").select("id,address,display_order,lat,lng").eq("tour_id", tour.id).order("display_order").order("id").limit(26);
    if (stopsError) return respond({ error: "Could not load tour stops" }, 500);
    if ((rows?.length || 0) > 24) return respond({ error: "Driving estimates support up to 24 showing stops" }, 422);
    const cacheKey = JSON.stringify(["showings-only", tour.id, rows]);
    const cached = cache.get(cacheKey);
    if (cached && cached.expires > Date.now()) return respond(cached.value);
    const remember = (value: unknown) => {
      if (cache.size >= 100) cache.delete(cache.keys().next().value!);
      cache.set(cacheKey, { expires: Date.now() + 300000, value });
    };
    const storeKey = `tour-directions:${tour.id}`;
    const revision = await sha256Hex(cacheKey);
    const stored = await providerCacheRead(storeKey);
    const saved = stored?.payload as { revision?: string; value?: unknown } | undefined;
    if (saved?.revision === revision && saved.value) {
      remember(saved.value);
      return respond(saved.value);
    }
    const stops: { id: string; lat: number; lng: number }[] = [];
    for (const stop of rows || []) {
      const point = stop.lat != null && stop.lng != null ? { lat: stop.lat, lng: stop.lng } : await locate(stop.address);
      if (point) stops.push({ id: stop.id, ...point });
    }
    const points = stops;
    let geometry = null;
    const drives: { from: string; to: string; seconds: number }[] = [];
    if (points.length >= 2) {
      const coordinates = points.map(point => `${point.lng},${point.lat}`).join(";");
      const result = await mapbox(`/directions/v5/mapbox/driving/${coordinates}`, { geometries: "geojson", overview: "full", steps: "false" });
      const route = result.routes?.[0];
      if (route) {
        geometry = route.geometry;
        for (let i = 0; i < route.legs.length; i++) {
          const seconds = route.legs[i].duration;
          if (Number.isFinite(seconds)) drives.push({ from: points[i].id, to: points[i + 1].id, seconds });
        }
      }
    }
    const value = { stops, geometry, drives, unlocated: (rows?.length || 0) - stops.length };
    remember(value);
    await providerCacheWrite(storeKey, { revision, value }, 200, ROUTE_TTL_MS);
    return respond(value);
  } catch (error) {
    const failure = error as { status?: number; details?: string; message?: string };
    if (failure.status) {
      console.error(`Mapbox request failed [${failure.status}]: ${failure.details}`);
      return respond({ error: "Driving estimates are temporarily unavailable" }, 502);
    }
    console.error("tour-directions failed", failure.message);
    return respond({ error: "Driving estimates are temporarily unavailable" }, 503);
  }
});
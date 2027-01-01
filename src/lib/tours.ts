import { supabase } from "@/integrations/supabase/client";
import { tourCopyDetails, tourStopCopies } from "./tourDuplication";

export type TourStatus = "draft" | "published";

export interface Tour {
  id: string;
  agent_id: string | null;
  slug: string;
  buyer_name: string;
  tour_date: string | null;
  area: string | null;
  start_location: string | null;
  start_time: string | null;
  co_agent_name: string | null;
  intro_message: string | null;
  status: TourStatus;
  archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface TourStop {
  id: string;
  tour_id: string;
  display_order: number;
  address: string;
  arrival_time: string | null;
  showing_date: string | null;
  list_price: number | null;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  mls_number: string | null;
  photo_url: string | null;
  buyer_note: string | null;
  agent_note: string | null;
  lat: number | null;
  lng: number | null;
}

export interface TourFeedback {
  id: string;
  tour_id: string;
  stop_id: string | null;
  rating: number | null;
  comment: string | null;
  created_at: string;
  updated_at: string;
}

export const AGENT_PHONE = "+15126613843";
export const AGENT_PHONE_DISPLAY = "(512) 661-3843";

const MAPBOX_TOKEN =
  "pk.eyJ1IjoidHNoZXJ3b29kIiwiYSI6ImNtbmY4aHgxODA2N3cycHEyMjdkdHNlbmQifQ.hx2cAV-r1oFxK03uouKCJQ";

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export const uniqueSlug = async (base: string): Promise<string> => {
  const root = slugify(base) || "tour";
  let candidate = root;
  let suffix = 2;
  for (let guard = 0; guard < 50; guard += 1) {
    const { data } = await supabase.from("tours").select("slug").eq("slug", candidate).maybeSingle();
    if (!data) return candidate;
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
  return candidate;
};

export const formatPrice = (value: number | null): string =>
  value == null ? "" : `$${Math.round(value).toLocaleString("en-US")}`;

export async function duplicateBuyerTour(tour: Tour, stops: TourStop[], agentId?: string | null): Promise<Tour> {
  const slug = await uniqueSlug(`${tour.slug}-copy`);
  const { data: copy, error } = await supabase.from("tours").insert({ ...tourCopyDetails(tour, agentId ?? tour.agent_id), slug }).select("*").single();
  if (error || !copy) throw error || new Error("Could not duplicate tour");
  if (stops.length) {
    const { error: stopError } = await supabase.from("tour_stops").insert(tourStopCopies(stops, copy.id));
    if (stopError) { await supabase.from("tours").delete().eq("id", copy.id); throw stopError; }
  }
  return copy as Tour;
}

export const formatTourDate = (value: string | null): string => {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export const routeUrl = (stops: TourStop[], startLocation?: string | null): string => {
  const segments = [startLocation, ...stops.map((stop) => stop.address)]
    .map((segment) => (segment ?? "").trim())
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment));
  return `https://www.google.com/maps/dir/${segments.join("/")}`;
};

export const directionsUrl = (address: string): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

export const geocodeAddress = async (
  address: string,
): Promise<{ lat: number; lng: number } | null> => {
  const trimmed = address.trim();
  if (!trimmed) return null;
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
      trimmed,
    )}.json?access_token=${MAPBOX_TOKEN}&limit=1&types=address`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const payload = await response.json();
    const center = payload?.features?.[0]?.center;
    if (!Array.isArray(center) || center.length < 2) return null;
    return { lng: center[0], lat: center[1] };
  } catch {
    return null;
  }
};

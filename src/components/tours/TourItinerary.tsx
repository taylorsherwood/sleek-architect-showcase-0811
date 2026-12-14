import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, ThumbsDown, Phone, MessageSquare, Route, ArrowUpRight, Check, Car } from "lucide-react";
import TourStopsMap from "@/components/TourStopsMap";
import TourContactFooter from "./TourContactFooter";
import { supabase } from "@/integrations/supabase/client";
import { AGENT_PHONE, directionsUrl, formatPrice, formatTourDate, routeUrl, type Tour, type TourStop } from "@/lib/tours";
import { numberedMapStops, streetName, driveLabel } from "@/lib/tourPresentation";
import taylorPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import "./tour-itinerary.css";

type Reaction = "love" | "pass";
export interface TourRouting { stops: { id: string; lat: number; lng: number }[]; start: { lat: number; lng: number } | null; geometry: { type: "LineString"; coordinates: number[][] } | null; drives: { from: string; to: string; seconds: number }[]; unlocated?: number }

export default function TourItinerary({ tour, stops, preview = false, routingRevision = 0 }: { tour: Tour; stops: TourStop[]; preview?: boolean; routingRevision?: number }) {
  const [selectedId, setSelectedId] = useState(stops[0]?.id || "");
  const [reactions, setReactions] = useState<Record<string, Reaction>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const routeQuery = useQuery({
    queryKey: ["tour-directions", tour.id, preview ? routingRevision : [tour.start_location, stops.map(s => [s.id, s.address, s.lat, s.lng])]],
    enabled: stops.length > 0,
    staleTime: 300000, retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("tour-directions", { body: { tourId: tour.id } });
      if (error) throw new Error("Driving estimates are temporarily unavailable.");
      return data as TourRouting;
    },
  });
  const mapStops = useMemo(() => numberedMapStops(stops.map(stop => {
    const located = routeQuery.data?.stops.find(s => s.id === stop.id);
    return { ...stop, lat: stop.lat ?? located?.lat ?? null, lng: stop.lng ?? located?.lng ?? null };
  })), [stops, routeQuery.data]);
  const jump = (id: string) => {
    setSelectedId(id);
    const parent = document.getElementById(`${preview ? "preview-" : ""}tour-stop-${id}`);
    parent?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  };
  const send = async (stop: TourStop) => {
    if (preview || !reactions[stop.id] || sent[stop.id]) return;
    setSaving(stop.id); setErrors(old => ({ ...old, [stop.id]: "" }));
    const { error } = await supabase.from("tour_feedback").insert({ tour_id: tour.id, stop_id: stop.id, reaction: reactions[stop.id], comment: comments[stop.id]?.trim() || null });
    setSaving(null);
    if (error) setErrors(old => ({ ...old, [stop.id]: "Your note could not be sent. Please try again." }));
    else setSent(old => ({ ...old, [stop.id]: true }));
  };

  return <div className={`tour-itinerary${preview ? " tour-itinerary-preview" : ""}`}>
    <section className="tour-hero" aria-label="Tour overview">
      {stops[0]?.photo_url && <img src={stops[0].photo_url} alt={stops[0].address} className="tour-hero-photo" />}
      <div className="tour-hero-shade" />
      <div className="tour-hero-copy"><p className="tour-eyebrow">Echelon Property Group · Your private itinerary</p>
        {preview ? <h2>{tour.buyer_name}'s Home Tour</h2> : <h1>{tour.buyer_name}'s Home Tour</h1>}
        <p className="tour-hero-details">{[formatTourDate(tour.tour_date), tour.area, `${stops.length} ${stops.length === 1 ? "home" : "homes"}`, tour.start_time ? `Starts ${tour.start_time}` : ""].filter(Boolean).join(" · ")}</p>
      </div>
    </section>
    <div className="tour-content">
      <section className="tour-intro"><img src={taylorPortrait.url} alt="Taylor Sherwood" /><div><p className="tour-eyebrow">A note from Taylor</p><p>{tour.intro_message || "Your homes, in showing order. I’m here for questions along the way."}</p><span>Taylor Sherwood · Echelon Property Group</span></div></section>
      {stops.length > 0 && <section className="tour-day" aria-label="Day at a glance"><div className="tour-section-title"><h2>Day at a glance</h2><span>{tour.start_time || "Your showing itinerary"}</span></div>
        <div className="tour-timeline">{stops.map((stop,index) => <button key={stop.id} onClick={() => jump(stop.id)} aria-label={`Jump to stop ${index + 1}: ${streetName(stop.address)}`} aria-pressed={selectedId === stop.id}><span className="tour-stop-number">{index + 1}</span><span><strong>{stop.arrival_time || "Time to be confirmed"}</strong><span>{streetName(stop.address) || "Property details to come"}</span></span></button>)}</div>
      </section>}
      {mapStops.length > 0 && <section className="tour-route-section" aria-label="Tour route"><div className="tour-section-title"><h2>Your route</h2><a href={routeUrl(stops, tour.start_location)} target="_blank" rel="noopener noreferrer">Open full route <ArrowUpRight size={14} /></a></div><TourStopsMap stops={mapStops} height={320} selectedId={selectedId} onSelect={jump} start={routeQuery.data?.start} geometry={routeQuery.data?.geometry} /><p className="tour-route-caption">{tour.start_location ? `Start: ${tour.start_location}. ` : ""}Select a numbered stop to view its details.{routeQuery.isError ? " Driving estimates are temporarily unavailable; use Maps for current directions." : ""}{routeQuery.data?.unlocated ? " Some addresses could not be located. Use each property's directions link." : ""}</p></section>}
      <section className="tour-stops" aria-label="Tour properties">
        {stops.map((stop,index) => {
          const duration = driveLabel(routeQuery.data?.drives.find(d => d.from === stop.id && d.to === stops[index + 1]?.id)?.seconds);
          const specs = [stop.list_price != null ? formatPrice(stop.list_price) : null, stop.beds != null ? `${stop.beds} beds` : null, stop.baths != null ? `${stop.baths} baths` : null, stop.sqft != null ? `${stop.sqft.toLocaleString()} sq ft` : null].filter(Boolean);
          return <div key={stop.id}><article id={`${preview ? "preview-" : ""}tour-stop-${stop.id}`} className={`tour-stop-card${selectedId === stop.id ? " is-selected" : ""}`} onClick={() => setSelectedId(stop.id)} aria-label={`Stop ${index + 1}: ${stop.address}`}>
            <div className={`tour-stop-photo${stop.photo_url ? "" : " is-empty"}`}>
              {stop.photo_url && <img src={stop.photo_url} alt={stop.address} loading="lazy" />}
              <div className="tour-stop-photo-label"><span className="tour-stop-badge">{String(index + 1).padStart(2,"0")}</span><span>{stop.arrival_time ? `Arrive around ${stop.arrival_time}` : "Showing time to be confirmed"}</span></div>
            </div>
            <div className="tour-stop-body"><button className="tour-address-button" onClick={() => setSelectedId(stop.id)} aria-label={`Select stop ${index + 1}`}><h2>{stop.address || "Property details to come"}</h2></button>
              {(stop.showing_date || tour.tour_date) && <p className="tour-stop-date">{formatTourDate(stop.showing_date || tour.tour_date)}</p>}
              <div className="tour-spec-row">{specs.map(spec => <span key={spec}>{spec}</span>)}</div>
              {stop.mls_number && <p className="tour-mls">MLS {stop.mls_number}</p>}
              {stop.buyer_note && <div className="tour-personal-note"><p className="tour-eyebrow">Why I included it</p><p>{stop.buyer_note}</p><span>— Taylor</span></div>}
              <a href={directionsUrl(stop.address)} target="_blank" rel="noopener noreferrer" className="tour-button tour-directions">Get directions <ArrowUpRight size={16} /></a>
              <div className="tour-feedback">{sent[stop.id] ? <p role="status" className="tour-feedback-confirmation"><Check size={18} />Thank you. Your notes are with Taylor.</p> : <>
                <p className="tour-eyebrow">How does this home feel?</p><div className="tour-feedback-buttons">
                  <button aria-pressed={reactions[stop.id] === "love"} onClick={() => setReactions(old => ({ ...old, [stop.id]: "love" }))}><Heart size={18} fill={reactions[stop.id] === "love" ? "currentColor" : "none"} />Loved it</button>
                  <button aria-pressed={reactions[stop.id] === "pass"} onClick={() => setReactions(old => ({ ...old, [stop.id]: "pass" }))}><ThumbsDown size={18} />Not for me</button>
                </div>{reactions[stop.id] && <p className="tour-reaction-hint" role="status">{reactions[stop.id] === "love" ? "A favorite. Add a thought for Taylor below." : "Noted. Tell Taylor what didn’t fit below."}</p>}
                <textarea aria-label={`Comment on stop ${index + 1}`} placeholder="What stood out? Add a note for Taylor." maxLength={500} rows={2} value={comments[stop.id] || ""} onChange={e => setComments(old => ({ ...old, [stop.id]: e.target.value }))} />
                {errors[stop.id] && <p role="alert">{errors[stop.id]}</p>}
                <button className="tour-send-note" disabled={preview || !reactions[stop.id] || saving === stop.id} onClick={() => void send(stop)}>{preview ? "Feedback is disabled in preview" : saving === stop.id ? "Sending…" : "Send note"}</button>
              </>}</div>
            </div>
          </article>{index < stops.length - 1 && <div className="tour-drive"><Car size={16} /><span>{duration || (routeQuery.isLoading ? "Checking drive time…" : "Next stop · open Maps for drive time")}</span>{duration && <small>Estimated driving time</small>}</div>}</div>;
        })}
        {!stops.length && <p className="tour-empty">Homes will appear here once added to your itinerary.</p>}
      </section>
    </div>
    <TourContactFooter />
    {!preview && <nav className="tour-mobile-actions" aria-label="Tour quick actions"><a href={`tel:${AGENT_PHONE}`}><Phone size={18} /><span>Call Taylor</span></a><a href={`sms:${AGENT_PHONE}`}><MessageSquare size={18} /><span>Text Taylor</span></a><a href={routeUrl(stops, tour.start_location)} target="_blank" rel="noopener noreferrer"><Route size={18} /><span>Full route in Maps</span></a></nav>}
  </div>;
}
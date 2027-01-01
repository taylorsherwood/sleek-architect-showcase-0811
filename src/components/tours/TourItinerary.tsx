import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star, Phone, MessageSquare, Route, ArrowUpRight, Check, Car, Mail } from "lucide-react";
import TourStopsMap from "@/components/TourStopsMap";
import TourContactFooter from "./TourContactFooter";
import { supabase } from "@/integrations/supabase/client";
import { directionsUrl, formatPrice, formatTourDate, routeUrl, type Tour, type TourStop } from "@/lib/tours";
import { DEFAULT_TOUR_AGENT, agentFirstName, agentPhoneHref, tourAgentName, type TourAgent } from "@/lib/tourAgent";
import { numberedMapStops, streetName, driveLabel, formatTourStopFacts } from "@/lib/tourPresentation";
import taylorPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import "./tour-itinerary.css";

type SaveStatus = "saving" | "saved" | "error";
const VISITOR_KEY = "epg-tour-visitor";
let memoryToken = "";
// A private per-browser key: it lets a returning buyer see and edit only their own feedback.
const visitorToken = () => {
  const fresh = () => `${crypto.randomUUID()}${crypto.randomUUID()}`;
  try {
    let token = window.localStorage.getItem(VISITOR_KEY);
    if (!token || token.length < 32) { token = fresh(); window.localStorage.setItem(VISITOR_KEY, token); }
    return token;
  } catch { return memoryToken || (memoryToken = fresh()); }
};
export interface TourRouting { stops: { id: string; lat: number; lng: number }[]; geometry: { type: "LineString"; coordinates: number[][] } | null; drives: { from: string; to: string; seconds: number }[]; unlocated?: number }

export default function TourItinerary({ tour, stops, agent, preview = false, routingRevision = 0 }: { tour: Tour; stops: TourStop[]; agent?: TourAgent | null; preview?: boolean; routingRevision?: number }) {
  const advisor = agent ?? DEFAULT_TOUR_AGENT;
  const advisorName = tourAgentName(agent);
  const advisorFirstName = agentFirstName(advisorName);
  const advisorPortrait = agent ? agent.headshot_url : taylorPortrait.url;
  const advisorPhone = advisor.phone?.trim() || "";
  const advisorPhoneHref = agentPhoneHref(advisorPhone);
  const [selectedId, setSelectedId] = useState(stops[0]?.id || "");
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Record<string, SaveStatus>>({});
  const latest = useRef<Record<string, { rating: number; comment: string }>>({});
  const inFlight = useRef<Record<string, boolean>>({});
  const dirty = useRef<Record<string, boolean>>({});
  const timers = useRef<Record<string, number>>({});
  const myFeedback = useQuery({
    queryKey: ["tour-my-feedback", tour.id], enabled: !preview, staleTime: Infinity, retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_my_tour_feedback", { _tour_id: tour.id, _visitor_token: visitorToken() });
      if (error) throw error;
      return data || [];
    },
  });
  useEffect(() => {
    if (!myFeedback.data) return;
    // Keep anything the buyer already changed in this visit; fill in the rest from what was saved.
    const saved = myFeedback.data.filter(row => row.stop_id && row.rating && !latest.current[row.stop_id]);
    saved.forEach(row => { latest.current[row.stop_id] = { rating: row.rating, comment: row.comment || "" }; });
    setRatings(old => ({ ...Object.fromEntries(saved.map(row => [row.stop_id, row.rating])), ...old }));
    setComments(old => ({ ...Object.fromEntries(saved.map(row => [row.stop_id, row.comment || ""])), ...old }));
  }, [myFeedback.data]);
  useEffect(() => () => { Object.values(timers.current).forEach(timer => window.clearTimeout(timer)); }, []);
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
  // One save at a time per stop; a change made mid-save is sent right after, so the latest version wins.
  const flush = async (stopId: string): Promise<void> => {
    const value = latest.current[stopId];
    if (preview || !value?.rating) return;
    if (inFlight.current[stopId]) { dirty.current[stopId] = true; return; }
    inFlight.current[stopId] = true;
    setStatus(old => ({ ...old, [stopId]: "saving" }));
    const { error } = await supabase.rpc("save_tour_feedback", { _tour_id: tour.id, _stop_id: stopId, _visitor_token: visitorToken(), _rating: value.rating, _comment: value.comment.trim() });
    inFlight.current[stopId] = false;
    if (dirty.current[stopId]) { dirty.current[stopId] = false; return flush(stopId); }
    setStatus(old => ({ ...old, [stopId]: error ? "error" : "saved" }));
  };
  const rate = (stopId: string, rating: number) => {
    if (preview) return;
    setRatings(old => ({ ...old, [stopId]: rating }));
    latest.current[stopId] = { rating, comment: latest.current[stopId]?.comment ?? "" };
    window.clearTimeout(timers.current[stopId]); delete timers.current[stopId];
    void flush(stopId);
  };
  const writeComment = (stopId: string, comment: string) => {
    if (preview) return;
    setComments(old => ({ ...old, [stopId]: comment }));
    latest.current[stopId] = { rating: latest.current[stopId]?.rating ?? 0, comment };
    window.clearTimeout(timers.current[stopId]);
    timers.current[stopId] = window.setTimeout(() => { delete timers.current[stopId]; void flush(stopId); }, 800);
  };
  const finishComment = (stopId: string) => {
    if (!timers.current[stopId]) return;
    window.clearTimeout(timers.current[stopId]); delete timers.current[stopId];
    void flush(stopId);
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
      <section className="tour-intro">{advisorPortrait ? <img src={advisorPortrait} alt={advisorName} /> : <div className="tour-agent-initials" aria-hidden="true">{advisorFirstName.charAt(0)}</div>}<div><p className="tour-eyebrow">A note from {advisorFirstName}</p><p>{tour.intro_message || "Your homes, in showing order. I’m here for questions along the way."}</p><span>{advisorName} · Echelon Property Group</span></div></section>
      {stops.length > 0 && <section className="tour-day" aria-label="Day at a glance"><div className="tour-section-title"><h2>Day at a glance</h2><span>{tour.start_time || "Your showing itinerary"}</span></div>
        <div className="tour-timeline">{stops.map((stop,index) => <button key={stop.id} onClick={() => jump(stop.id)} aria-label={`Jump to stop ${index + 1}: ${streetName(stop.address)}`} aria-pressed={selectedId === stop.id}><span className="tour-stop-number">{index + 1}</span><span><strong>{stop.arrival_time || "Time to be confirmed"}</strong><span>{streetName(stop.address) || "Property details to come"}</span></span></button>)}</div>
      </section>}
      {mapStops.length > 0 && <section className="tour-route-section" aria-label="Tour route"><div className="tour-section-title"><h2>Your route</h2><a href={routeUrl(stops, tour.start_location)} target="_blank" rel="noopener noreferrer">Open full route <ArrowUpRight size={14} /></a></div><TourStopsMap stops={mapStops} height={320} selectedId={selectedId} onSelect={jump} geometry={routeQuery.data?.geometry} /><p className="tour-route-caption">Select a numbered stop to view its details.{routeQuery.isError ? " Driving estimates are temporarily unavailable; use Maps for current directions." : ""}{routeQuery.data?.unlocated ? " Some addresses could not be located. Use each property's directions link." : ""}</p></section>}
      <section className="tour-stops" aria-label="Tour properties">
        {stops.map((stop,index) => {
          const duration = driveLabel(routeQuery.data?.drives.find(d => d.from === stop.id && d.to === stops[index + 1]?.id)?.seconds);
          const specs = [stop.list_price != null ? formatPrice(stop.list_price) : null, formatTourStopFacts(stop)].filter(Boolean);
          return <div key={stop.id}><article id={`${preview ? "preview-" : ""}tour-stop-${stop.id}`} className={`tour-stop-card${selectedId === stop.id ? " is-selected" : ""}`} onClick={() => setSelectedId(stop.id)} aria-label={`Stop ${index + 1}: ${stop.address}`}>
            <div className={`tour-stop-photo${stop.photo_url ? "" : " is-empty"}`}>
              {stop.photo_url && <img src={stop.photo_url} alt={stop.address} loading="lazy" />}
              <div className="tour-stop-photo-label"><span className="tour-stop-badge">{String(index + 1).padStart(2,"0")}</span><span>{stop.arrival_time ? `Arrive around ${stop.arrival_time}` : "Showing time to be confirmed"}</span></div>
            </div>
            <div className="tour-stop-body"><button className="tour-address-button" onClick={() => setSelectedId(stop.id)} aria-label={`Select stop ${index + 1}`}><h2>{stop.address || "Property details to come"}</h2></button>
              {(stop.showing_date || tour.tour_date) && <p className="tour-stop-date">{formatTourDate(stop.showing_date || tour.tour_date)}</p>}
              <div className="tour-spec-row">{specs.map(spec => <span key={spec}>{spec}</span>)}</div>
              {stop.mls_number && <p className="tour-mls">MLS {stop.mls_number}</p>}
              {stop.buyer_note && <div className="tour-personal-note"><p className="tour-eyebrow">Why I included it</p><p>{stop.buyer_note}</p><span>— {advisorFirstName}</span></div>}
              <a href={directionsUrl(stop.address)} target="_blank" rel="noopener noreferrer" className="tour-button tour-directions">Get directions <ArrowUpRight size={16} /></a>
              <div className="tour-feedback">
                <p className="tour-eyebrow" id={`${preview ? "preview-" : ""}rating-label-${stop.id}`}>How would you rate this home?</p>
                <div className="tour-stars" role="group" aria-labelledby={`${preview ? "preview-" : ""}rating-label-${stop.id}`}>
                  {[1,2,3,4,5].map(value => <button key={value} type="button" disabled={preview} aria-pressed={ratings[stop.id] === value} aria-label={`Rate stop ${index + 1} ${value} ${value === 1 ? "star" : "stars"}`} className={(ratings[stop.id] || 0) >= value ? "is-on" : ""} onClick={event => { event.stopPropagation(); rate(stop.id, value); }}><Star size={26} strokeWidth={1.25} fill={(ratings[stop.id] || 0) >= value ? "currentColor" : "none"} /></button>)}
                </div>
                <textarea aria-label={`Comment on stop ${index + 1}`} placeholder={`Optional: what stood out? Add a note for ${advisorFirstName}.`} maxLength={500} rows={2} disabled={preview} value={comments[stop.id] || ""} onChange={e => writeComment(stop.id, e.target.value)} onBlur={() => finishComment(stop.id)} />
                <p className="tour-feedback-status" aria-live="polite">
                  {preview ? "Feedback is disabled in preview"
                    : status[stop.id] === "error" ? <span role="alert">Your feedback could not be saved. Please try again.</span>
                    : !ratings[stop.id] && comments[stop.id]?.trim() ? "Choose a star rating to save your note."
                    : status[stop.id] === "saving" ? "Saving…"
                    : status[stop.id] === "saved" ? <span className="tour-saved"><Check size={14} />Saved</span>
                    : ratings[stop.id] ? "You can change your rating or note anytime." : ""}
                </p>
              </div>
            </div>
          </article>{index < stops.length - 1 && <div className="tour-drive"><Car size={16} /><span>{duration || (routeQuery.isLoading ? "Checking drive time…" : "Next stop · open Maps for drive time")}</span>{duration && <small>Estimated driving time</small>}</div>}</div>;
        })}
        {!stops.length && <p className="tour-empty">Homes will appear here once added to your itinerary.</p>}
      </section>
    </div>
    <TourContactFooter agent={agent} />
    {!preview && <nav className={`tour-mobile-actions${advisorPhoneHref ? "" : " is-email-only"}`} aria-label="Tour quick actions">{advisorPhoneHref ? <><a href={`tel:${advisorPhoneHref}`}><Phone size={18} /><span>Call {advisorFirstName}</span></a><a href={`sms:${advisorPhoneHref}`}><MessageSquare size={18} /><span>Text {advisorFirstName}</span></a></> : <a href={`mailto:${advisor.email}`}><Mail size={18} /><span>Email {advisorFirstName}</span></a>}<a href={routeUrl(stops, tour.start_location)} target="_blank" rel="noopener noreferrer"><Route size={18} /><span>Full route in Maps</span></a></nav>}
  </div>;
}
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import TourDatePicker from "@/components/admin/TourDatePicker";
import TourSharePreview from "@/components/admin/TourSharePreview";
import TourItinerary from "@/components/tours/TourItinerary";
import { tourShareUrl } from "@/lib/tourSharing";
import { type TourAgent } from "@/lib/tourAgent";
import { SHOWING_TIMES, sortShowingStops } from "@/lib/tourSchedule";
import { ArrowUp, ArrowDown, GripVertical, ImagePlus, Star } from "lucide-react";
import { summarizeTourFeedback, formatStarAverage, feedbackTimeLabel } from "@/lib/tourFeedback";
import {
  geocodeAddress,
  duplicateBuyerTour,
  routeUrl,
  type Tour,
  type TourFeedback,
  type TourStop,
} from "@/lib/tours";

const newStop = (tourId: string, order: number): TourStop => ({
  id: crypto.randomUUID(),
  tour_id: tourId,
  display_order: order,
  address: "",
  arrival_time: "",
  showing_date: null,
  list_price: null,
  beds: null,
  baths: null,
  sqft: null,
  mls_number: "",
  photo_url: null,
  buyer_note: "",
  agent_note: "",
  lat: null,
  lng: null,
});

const stopPayload = (stop: TourStop) => ({
  display_order: stop.display_order,
  address: stop.address,
  arrival_time: stop.arrival_time || null,
  showing_date: stop.showing_date,
  list_price: stop.list_price,
  beds: stop.beds,
  baths: stop.baths,
  sqft: stop.sqft,
  mls_number: stop.mls_number || null,
  photo_url: stop.photo_url,
  buyer_note: stop.buyer_note || null,
  agent_note: stop.agent_note || null,
  lat: stop.lat,
  lng: stop.lng,
});

const numberOr = (raw: string): number | null => {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
};

const formatBathsValue = (value: number | null) => value == null ? "" : String(value);

const BathsInput = ({ value, onChange }: { value: number | null; onChange: (value: number | null) => void }) => {
  const [draft, setDraft] = useState(formatBathsValue(value));
  const [editing, setEditing] = useState(false);
  const committedValue = useRef(value);

  useEffect(() => {
    committedValue.current = value;
    if (!editing) setDraft(formatBathsValue(value));
  }, [value, editing]);

  return <input
    aria-label="Baths"
    type="number"
    min="0"
    step="0.5"
    inputMode="decimal"
    className={fieldClass}
    value={draft}
    onFocus={() => setEditing(true)}
    onChange={(event) => {
      const raw = event.target.value;
      setDraft(raw);
      const parsed = numberOr(raw);
      committedValue.current = parsed;
      onChange(parsed);
    }}
    onBlur={() => {
      setEditing(false);
      setDraft(formatBathsValue(committedValue.current));
    }}
  />;
};

const Stars = ({ value }: { value: number }) => <span className="inline-flex items-center gap-0.5 align-middle" role="img" aria-label={`${formatStarAverage(value)} out of 5 stars`}>
  {[1,2,3,4,5].map(star => <Star key={star} size={15} strokeWidth={1.25} className={Math.round(value) >= star ? "text-[#303030]" : "text-[#B3B3B3]"} fill={Math.round(value) >= star ? "currentColor" : "none"} />)}
</span>;

const fieldClass =
  "w-full border border-[#D6D6D6] bg-white px-3 py-2 text-[14px] text-[#303030] outline-none focus:border-[#303030]";
const labelClass = "block text-[10px] uppercase tracking-[0.18em] text-[#666666] mb-1.5";

const AdminTourEditor = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, canManageTours, loading, signOut } = useAuth();

  const [tour, setTour] = useState<Tour | null>(null);
  const [agent, setAgent] = useState<TourAgent | null>(null);
  const [stops, setStops] = useState<TourStop[]>([]);
  const [feedback, setFeedback] = useState<TourFeedback[]>([]);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [routingRevision, setRoutingRevision] = useState(0);

  const tourRef = useRef<Tour | null>(null);
  const stopsRef = useRef<TourStop[]>([]);
  const removedRef = useRef<string[]>([]);
  const timerRef = useRef<number | null>(null);
  const savingRef = useRef(false);
  const revisionRef = useRef(0);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!id || !canManageTours) return;
    setReady(false);
    setMissing(false);
    setAgent(null);

    (async () => {
      const { data: tourRow } = await supabase.from("tours").select("*").eq("id", id).maybeSingle();
      if (!tourRow) {
        setMissing(true);
        return;
      }

      tourRef.current = tourRow as Tour;
      setTour(tourRow as Tour);

      if (tourRow.agent_id) {
        const { data: agentRow } = await supabase.from("tour_agent_profiles")
          .select("user_id,full_name,title,email,phone,headshot_url,instagram_url,linkedin_url")
          .eq("user_id", tourRow.agent_id).maybeSingle();
        setAgent((agentRow as TourAgent | null) ?? null);
      }

      const { data: stopRows } = await supabase
        .from("tour_stops")
        .select("*")
        .eq("tour_id", id)
        .order("display_order", { ascending: true });

      const list = (stopRows as TourStop[]) ?? [];
      stopsRef.current = list;
      setStops(list);

      const { data: feedbackRows } = await supabase
        .from("tour_feedback")
        .select("*")
        .eq("tour_id", id)
        .not("rating", "is", null)
        .order("updated_at", { ascending: false });

      setFeedback((feedbackRows as TourFeedback[]) ?? []);
      setReady(true);
    })();

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [id, canManageTours]);

  const persist = async () => {
    const current = tourRef.current;
    if (!current || savingRef.current) return;
    savingRef.current = true;
    const revision = revisionRef.current;
    const snapshot = stopsRef.current.map((stop, display_order) => ({ ...stop, display_order }));
    const removed = [...removedRef.current];
    setSaveState("saving");
    setSaveError("");
    try {
      const { error: tourError } = await supabase.from("tours").update({
        buyer_name: current.buyer_name, tour_date: current.tour_date, area: current.area,
        start_location: current.start_location, start_time: current.start_time,
        co_agent_name: current.co_agent_name, intro_message: current.intro_message,
        status: current.status, archived: current.archived,
      }).eq("id", current.id);
      if (tourError) throw tourError;
      if (snapshot.length) {
        const { error } = await supabase.from("tour_stops").upsert(snapshot.map(stop => ({
          ...stopPayload(stop), id: stop.id, tour_id: current.id,
        })));
        if (error) throw error;
      }
      if (removed.length) {
        const { error } = await supabase.from("tour_stops").delete().in("id", removed);
        if (error) throw error;
        removedRef.current = removedRef.current.filter(id => !removed.includes(id));
      }
      setSaveState(revision === revisionRef.current ? "saved" : "saving");
      if (revision === revisionRef.current) setRoutingRevision(revision);
    } catch {
      setSaveState("error");
      setSaveError("Your latest changes could not be saved. Please try Save now again.");
    } finally {
      savingRef.current = false;
      if (revision !== revisionRef.current) void persist();
    }
  };

  const queueSave = () => {
    revisionRef.current += 1;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setSaveState("saving");
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      void persist();
    }, 900);
  };

  const setTourField = <K extends keyof Tour>(key: K, value: Tour[K]) => {
    if (!tourRef.current) return;
    const next = { ...tourRef.current, [key]: value };
    tourRef.current = next;
    setTour(next);
    if (key === "tour_date") {
      const ordered = sortShowingStops(stopsRef.current, next.tour_date);
      stopsRef.current = ordered;
      setStops(ordered);
    }
    queueSave();
  };

  const setStopField = <K extends keyof TourStop>(id: string, key: K, value: TourStop[K]) => {
    const updated = stopsRef.current.map((stop) => (stop.id === id ? {
      ...stop, [key]: value, ...(key === "address" ? { lat: null, lng: null } : {}),
    } : stop));
    const next = key === "arrival_time" || key === "showing_date"
      ? sortShowingStops(updated, tourRef.current?.tour_date ?? null) : updated;
    stopsRef.current = next;
    setStops(next);
    queueSave();
  };

  const addStop = () => {
    const next = [...stopsRef.current, newStop(tourRef.current?.id ?? "", stopsRef.current.length)];
    stopsRef.current = next;
    setStops(next);
    queueSave();
  };

  const removeStop = (id: string) => {
    removedRef.current.push(id);
    const next = stopsRef.current.filter((stop) => stop.id !== id);
    stopsRef.current = next;
    setStops(next);
    queueSave();
  };

  const reorderStops = (from: number, to: number) => {
    if (from === to) return;
    const next = [...stopsRef.current];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    stopsRef.current = next;
    setStops(next);
    setDragIndex(null);
    queueSave();
  };

  const uploadPhoto = async (id: string, file: File) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setSaveError("Choose a JPG, PNG, WebP, or AVIF photo under 10 MB.");
      return;
    }
    setUploadingId(id);
    const extension = file.type.split("/")[1];
    const path = `tours/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("listing-media").upload(path, file, { contentType: file.type });
    setUploadingId(null);
    if (error) { setSaveError("Photo upload failed. Please try again."); return; }
    const { data } = supabase.storage.from("listing-media").getPublicUrl(path);
    setStopField(id, "photo_url", data.publicUrl);
  };

  const locateStop = async (id: string, address: string) => {
    if (!address.trim()) return;
    const coords = await geocodeAddress(address);
    const current = stopsRef.current.find(stop => stop.id === id);
    if (!coords || current?.address !== address) return;
    const next = stopsRef.current.map(stop => stop.id === id ? { ...stop, ...coords } : stop);
    stopsRef.current = next;
    setStops(next);
    queueSave();
  };

  const copyLink = async () => {
    if (!tour) return;
    const url = tourShareUrl(tour.slug);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this tour link", url);
    }
  };

  const duplicate = async () => {
    if (!tourRef.current || duplicating) return;
    setDuplicating(true);
    try { const copy = await duplicateBuyerTour(tourRef.current, stopsRef.current, user?.id); navigate(`/admin/tours/${copy.id}`); }
    catch { setSaveError("The tour could not be duplicated. Please try again."); }
    finally { setDuplicating(false); }
  };

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!canManageTours) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-40 text-center">
          <h1 className="text-3xl font-display text-architectural mb-4">Access Denied</h1>
          <p className="text-muted-foreground mb-6">This account does not have admin access.</p>
          <button onClick={signOut} className="text-minimal border border-foreground px-6 py-3">
            SIGN OUT
          </button>
        </div>
      </div>
    );
  }

  if (missing) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-40 text-center">
          <h1 className="text-3xl font-display text-architectural mb-4">Tour not found</h1>
          <Link to="/admin/tours" className="text-minimal text-[#303030] hover:underline">
            Back to tours
          </Link>
        </div>
      </div>
    );
  }

  if (!ready || !tour) return <div className="min-h-screen bg-background" />;
  const feedbackSummary = summarizeTourFeedback(stops, feedback);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-[1560px]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-minimal text-[#666666] mb-2 tracking-[0.2em]">ECHELON PROPERTY GROUP · ADMIN</p>
              <h1 className="text-4xl font-display font-normal text-architectural">{tour.buyer_name}</h1>
              <p className="mt-2 text-xs text-muted-foreground">/tour/{tour.slug}</p>
              <p className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.15em]"><span className="h-2 w-2 rounded-full bg-foreground" />{tour.status === "published" ? "Live" : "Draft"}{tour.archived ? " · Archived" : ""}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => setPreviewOpen(!previewOpen)} className="text-minimal border border-foreground px-4 py-3 lg:hidden">{previewOpen ? "HIDE BUYER PREVIEW" : "SHOW BUYER PREVIEW"}</button>
              <button onClick={() => void duplicate()} disabled={duplicating} className="text-minimal border border-foreground px-4 py-3">{duplicating ? "DUPLICATING…" : "DUPLICATE TOUR"}</button>
              <button onClick={() => void persist()} className="text-minimal border border-foreground px-4 py-3">SAVE NOW</button>
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Save failed" : ""}
              </span>
              <button
                onClick={() => void copyLink()}
                disabled={tour.status !== "published" || tour.archived}
                title={tour.status !== "published" || tour.archived ? "Publish and unarchive this tour before sharing" : "Publish the website before sending this link"}
                className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
              >
                {copied ? "LINK COPIED" : "COPY LINK"}
              </button>
              <button
                onClick={() => setTourField("status", tour.status === "published" ? "draft" : "published")}
                className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
              >
                {tour.status === "published" ? "UNPUBLISH" : "PUBLISH"}
              </button>
              <Link
                to={`/tour/${tour.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
              >
                PREVIEW
              </Link>
            </div>
          </div>

          <Link to="/admin/tours" className="inline-block text-xs text-muted-foreground mb-6">← All buyer tours</Link>
          {saveError && <p role="alert" className="mb-6 border border-border p-4 text-sm">{saveError}</p>}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
          <div className="min-w-0">
          <section className="mb-10 border-t border-border pt-6" aria-label="Feedback summary">
            <h2 className="text-2xl font-display mb-4">Feedback summary</h2>
            {feedbackSummary.ratedStops === 0 ? <p className="text-sm text-muted-foreground">No feedback yet.</p> : <>
              <div className="flex flex-wrap gap-x-12 gap-y-4">
                <div><p className={labelClass}>Stops rated</p><p className="font-display text-3xl text-[#303030]">{feedbackSummary.ratedStops} <span className="text-sm text-[#666666]">of {feedbackSummary.totalStops}</span></p></div>
                <div><p className={labelClass}>Average rating</p><p className="font-display text-3xl text-[#303030]">{formatStarAverage(feedbackSummary.average!)} <span className="text-sm text-[#666666]">of 5</span></p></div>
              </div>
              <p className={`${labelClass} mt-6`}>Ranked highest to lowest</p>
              <ol className="divide-y divide-border border-y border-border">
                {feedbackSummary.ranked.map((stop, position) => <li key={stop.id} className="flex items-center gap-4 py-3 text-sm text-[#303030]">
                  <span className="w-5 text-[11px] text-[#666666]">{position + 1}</span>
                  <button className="min-w-0 flex-1 truncate text-left hover:underline" onClick={() => document.getElementById(`admin-property-${stop.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}>Stop {String(stop.number).padStart(2, "0")} · {stop.address || "Address to come"}</button>
                  <Stars value={stop.average} /><span className="w-8 text-right">{formatStarAverage(stop.average)}</span>
                </li>)}
              </ol>
            </>}
          </section>
          <TourSharePreview photo={stops[0]?.photo_url || null} count={stops.length} agent={agent} />
          <section className="border-y border-border bg-white py-7 mb-10">
            <h2 className="text-2xl font-display mb-5">Tour details</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Buyer name</label>
                <input
                  aria-label="Buyer name"
                  className={fieldClass}
                  value={tour.buyer_name}
                  onChange={(event) => setTourField("buyer_name", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Tour date</label>
                <TourDatePicker label="Tour date" value={tour.tour_date} onChange={(value) => setTourField("tour_date", value)} />
              </div>
              <div>
                <label className={labelClass}>City or area</label>
                <input
                  aria-label="City or area"
                  className={fieldClass}
                  value={tour.area ?? ""}
                  onChange={(event) => setTourField("area", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Co-agent name</label>
                <input
                  aria-label="Co-agent name"
                  className={fieldClass}
                  value={tour.co_agent_name ?? ""}
                  onChange={(event) => setTourField("co_agent_name", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Start location</label>
                <input
                  aria-label="Start location"
                  className={fieldClass}
                  value={tour.start_location ?? ""}
                  onChange={(event) => setTourField("start_location", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Start time</label>
                <select aria-label="Start time" className={fieldClass} value={SHOWING_TIMES.includes(tour.start_time ?? "") ? tour.start_time! : ""} onChange={event => setTourField("start_time", event.target.value)}>
                  <option value="">Select time</option>
                  {SHOWING_TIMES.map(time => <option key={time}>{time}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Intro message to the buyer</label>
                <textarea
                  aria-label="Intro message to the buyer"
                  rows={4}
                  className={fieldClass}
                  value={tour.intro_message ?? ""}
                  onChange={(event) => setTourField("intro_message", event.target.value)}
                />
              </div>
            </div>

            {stops.length > 0 && (
              <a
                href={routeUrl(stops, tour.start_location)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block text-xs text-[#303030] hover:underline"
              >
                Open the full day's route in Google Maps
              </a>
            )}
          </section>

          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-2xl font-display text-architectural">
                Properties <span className="text-sm text-muted-foreground">({stops.length})</span>
              </h2>
              <button onClick={addStop} className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors">
                + ADD PROPERTY
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-6">Showing times sort your properties automatically. Drag the handle or use the arrows to adjust the order manually.</p>
            <div className="mb-7 flex gap-3 overflow-x-auto pb-3" aria-label="Property reorder overview">
              {stops.map((stop,index) => <button key={stop.id} draggable onDragStart={() => setDragIndex(index)} onDragEnd={() => setDragIndex(null)} onDragOver={event => event.preventDefault()} onDrop={() => dragIndex !== null && reorderStops(dragIndex,index)} onClick={() => document.getElementById(`admin-property-${stop.id}`)?.scrollIntoView({ behavior:"smooth",block:"start" })} className="w-36 shrink-0 border border-border bg-background text-left" aria-label={`Go to property ${index + 1}`}>
                {stop.photo_url ? <img src={stop.photo_url} alt="" className="h-20 w-full object-cover" /> : <div className="flex h-20 items-center justify-center bg-secondary"><ImagePlus size={22} /></div>}
                <span className="block px-3 pt-2 text-xs">{String(index + 1).padStart(2,"0")} · {stop.arrival_time || "Unscheduled"}</span><span className="block truncate px-3 pb-3 pt-1 text-[10px] text-muted-foreground">{stop.address || "Add address"}</span>
              </button>)}
            </div>
            <div className="space-y-8">
              {stops.map((stop, index) => (
                <div
                  key={stop.id}
                  id={`admin-property-${stop.id}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => dragIndex !== null && reorderStops(dragIndex, index)}
                  role="group"
                  aria-label={`Property ${index + 1}`}
                  className="border-t border-border bg-white pt-5"
                >
                  <div
                    className="flex items-center justify-between mb-5"
                  >
                    <div className="flex items-center gap-3">
                      <span draggable onDragStart={() => setDragIndex(index)} onDragEnd={() => setDragIndex(null)} className="cursor-grab p-2" title="Drag to reorder"><GripVertical size={18} /></span>
                      <h3 className="text-lg font-display">Property {String(index + 1).padStart(2, "0")}</h3>
                      <button aria-label="Move property up" disabled={index === 0} onClick={() => reorderStops(index, index - 1)} className="p-2 disabled:opacity-25"><ArrowUp size={16} /></button>
                      <button aria-label="Move property down" disabled={index === stops.length - 1} onClick={() => reorderStops(index, index + 1)} className="p-2 disabled:opacity-25"><ArrowDown size={16} /></button>
                    </div>
                    <button
                      onClick={() => removeStop(stop.id)}
                      className="text-[11px] uppercase tracking-[0.16em] text-[#666666] hover:text-[#303030]"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className={labelClass}>Address</label>
                      <input
                  aria-label="Address"
                        className={fieldClass}
                        placeholder="123 Main St, Austin, TX"
                        value={stop.address}
                        onChange={(event) => setStopField(stop.id, "address", event.target.value)}
                        onBlur={() => void locateStop(stop.id, stop.address)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Showing date</label>
                      <TourDatePicker label="Showing date" value={stop.showing_date || tour.tour_date} onChange={value => setStopField(stop.id, "showing_date", value)} />
                    </div>
                    <div>
                      <label className={labelClass}>Showing start time</label>
                      <select aria-label="Showing start time" className={fieldClass} value={SHOWING_TIMES.includes(stop.arrival_time ?? "") ? stop.arrival_time! : ""} onChange={event => setStopField(stop.id, "arrival_time", event.target.value)}>
                        <option value="">Select time</option>
                        {SHOWING_TIMES.map(time => <option key={time}>{time}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>MLS number</label>
                      <input
                  aria-label="MLS number"
                        className={fieldClass}
                        value={stop.mls_number ?? ""}
                        onChange={(event) => setStopField(stop.id, "mls_number", event.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>List price</label>
                      <input
                  aria-label="List price"
                        className={fieldClass}
                        inputMode="numeric"
                        value={stop.list_price ?? ""}
                        onChange={(event) => setStopField(stop.id, "list_price", numberOr(event.target.value))}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className={labelClass}>Beds</label>
                        <input
                  aria-label="Beds"
                          className={fieldClass}
                          inputMode="decimal"
                          value={stop.beds ?? ""}
                          onChange={(event) => setStopField(stop.id, "beds", numberOr(event.target.value))}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Baths</label>
                        <BathsInput value={stop.baths} onChange={value => setStopField(stop.id, "baths", value)} />
                      </div>
                      <div>
                        <label className={labelClass}>Sq ft</label>
                        <input
                  aria-label="Sq ft"
                          className={fieldClass}
                          inputMode="numeric"
                          value={stop.sqft ?? ""}
                          onChange={(event) => setStopField(stop.id, "sqft", numberOr(event.target.value))}
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Property photo</label>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                        {stop.photo_url ? <img src={stop.photo_url} alt={stop.address || "Property photo"} className="h-36 w-full sm:w-56 object-cover" /> : <div className="h-36 w-full sm:w-56 bg-secondary flex items-center justify-center"><ImagePlus size={28} strokeWidth={1} className="text-muted-foreground" /></div>}
                        <label className="cursor-pointer text-sm border border-border px-5 py-3 text-center">
                          {uploadingId === stop.id ? "Uploading…" : stop.photo_url ? "Replace photo" : "Upload photo"}
                          <input aria-label="Property photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploadingId === stop.id} className="sr-only" onChange={event => {
                            const file = event.target.files?.[0];
                            if (file) void uploadPhoto(stop.id, file);
                            event.target.value = "";
                          }} />
                        </label>
                        <span className="text-xs text-muted-foreground">JPG, PNG, WebP or AVIF · Up to 10 MB</span>
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Why I included it (buyer sees this)</label>
                      <textarea
                  aria-label="Why I included it (buyer sees this)"
                        rows={3}
                        className={fieldClass}
                        value={stop.buyer_note ?? ""}
                        onChange={(event) => setStopField(stop.id, "buyer_note", event.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Private agent note (buyer never sees this)</label>
                      <textarea
                  aria-label="Private agent note (buyer never sees this)"
                        rows={3}
                        className={fieldClass}
                        value={stop.agent_note ?? ""}
                        onChange={(event) => setStopField(stop.id, "agent_note", event.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mt-6 border-t border-border pt-4" aria-label={`Buyer feedback for property ${index + 1}`} role="group">
                    <p className={labelClass}>Buyer feedback</p>
                    {feedback.filter(entry => entry.stop_id === stop.id).map(entry => <div key={entry.id} className="py-2">
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#303030]"><Stars value={entry.rating ?? 0} /><span>{entry.rating} of 5</span><span className="text-[11px] text-[#666666]">{feedbackTimeLabel(entry.created_at, entry.updated_at)}</span></p>
                      {entry.comment && <p className="mt-2 whitespace-pre-line text-sm text-[#404040]">“{entry.comment}”</p>}
                    </div>)}
                    {!feedback.some(entry => entry.stop_id === stop.id) && <p className="text-sm text-muted-foreground">No feedback yet.</p>}
                  </div>
                </div>
              ))}

              {stops.length === 0 && (
                <p className="text-muted-foreground">Add your first property to start planning the tour.</p>
              )}
            </div>
          </section>

          </div>
          <aside className={`${previewOpen ? "order-first block" : "hidden"} min-w-0 lg:order-last lg:block`} aria-label="Live buyer preview">
            <div className="lg:sticky lg:top-24"><h2 className="mb-2 font-display text-2xl">Live buyer preview</h2><p className="mb-4 text-xs text-muted-foreground">Changes appear as you edit. Buyer feedback is disabled here.</p><div className="max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-background"><TourItinerary key={tour.id} tour={tour} stops={stops} agent={agent} preview routingRevision={routingRevision} /></div></div>
          </aside>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTourEditor;

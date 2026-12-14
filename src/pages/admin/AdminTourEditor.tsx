import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navigation from "@/components/Navigation";
import {
  geocodeAddress,
  routeUrl,
  type Tour,
  type TourFeedback,
  type TourStop,
} from "@/lib/tours";

const newStop = (tourId: string, order: number): TourStop => ({
  id: `temp-${Math.random().toString(36).slice(2)}`,
  tour_id: tourId,
  display_order: order,
  address: "",
  arrival_time: "",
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

const fieldClass =
  "w-full border border-[#D6D6D6] bg-white px-3 py-2 text-[14px] text-[#303030] outline-none focus:border-[#303030]";
const labelClass = "block text-[10px] uppercase tracking-[0.18em] text-[#666666] mb-1.5";

const AdminTourEditor = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin, loading, signOut } = useAuth();

  const [tour, setTour] = useState<Tour | null>(null);
  const [stops, setStops] = useState<TourStop[]>([]);
  const [feedback, setFeedback] = useState<TourFeedback[]>([]);
  const [ready, setReady] = useState(false);
  const [missing, setMissing] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const tourRef = useRef<Tour | null>(null);
  const stopsRef = useRef<TourStop[]>([]);
  const removedRef = useRef<string[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!id || !isAdmin) return;

    (async () => {
      const { data: tourRow } = await supabase.from("tours").select("*").eq("id", id).maybeSingle();
      if (!tourRow) {
        setMissing(true);
        return;
      }

      tourRef.current = tourRow as Tour;
      setTour(tourRow as Tour);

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
        .order("created_at", { ascending: false });

      setFeedback((feedbackRows as TourFeedback[]) ?? []);
      setReady(true);
    })();

    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [id, isAdmin]);

  const persist = async () => {
    const current = tourRef.current;
    if (!current) return;

    setSaveState("saving");

    const located = await Promise.all(
      stopsRef.current.map(async (stop) => {
        if ((stop.lat == null || stop.lng == null) && stop.address.trim()) {
          const coords = await geocodeAddress(stop.address);
          if (coords) return { ...stop, ...coords };
        }
        return stop;
      }),
    );

    const ordered = located.map((stop, index) => ({ ...stop, display_order: index }));
    stopsRef.current = ordered;
    setStops(ordered);

    const { error: tourError } = await supabase
      .from("tours")
      .update({
        buyer_name: current.buyer_name,
        tour_date: current.tour_date,
        area: current.area,
        start_location: current.start_location,
        start_time: current.start_time,
        co_agent_name: current.co_agent_name,
        intro_message: current.intro_message,
        status: current.status,
        archived: current.archived,
      })
      .eq("id", current.id);

    const fresh = ordered.filter((stop) => stop.id.startsWith("temp-"));
    const saved = ordered.filter((stop) => !stop.id.startsWith("temp-"));

    for (const stop of saved) {
      await supabase.from("tour_stops").update(stopPayload(stop)).eq("id", stop.id);
    }

    if (fresh.length) {
      const { data: inserted } = await supabase
        .from("tour_stops")
        .insert(fresh.map((stop) => ({ ...stopPayload(stop), tour_id: current.id })))
        .select("id, display_order");

      if (inserted) {
        const next = stopsRef.current.map((stop) => {
          const match = (inserted as { id: string; display_order: number }[]).find(
            (row) => row.display_order === stop.display_order,
          );
          return match ? { ...stop, id: match.id } : stop;
        });
        stopsRef.current = next;
        setStops(next);
      }
    }

    if (removedRef.current.length) {
      await supabase.from("tour_stops").delete().in("id", removedRef.current);
      removedRef.current = [];
    }

    setSaveState(tourError ? "error" : "saved");
  };

  const queueSave = () => {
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
    queueSave();
  };

  const setStopField = <K extends keyof TourStop>(id: string, key: K, value: TourStop[K]) => {
    const next = stopsRef.current.map((stop) => (stop.id === id ? { ...stop, [key]: value } : stop));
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
    if (!id.startsWith("temp-")) removedRef.current.push(id);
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
    const extension = file.name.split(".").pop() ?? "jpg";
    const path = `tours/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("listing-media").upload(path, file, {
      contentType: file.type,
    });

    if (error) {
      window.alert(error.message);
      return;
    }

    const { data } = supabase.storage.from("listing-media").getPublicUrl(path);
    setStopField(id, "photo_url", data.publicUrl);
  };

  const copyLink = async () => {
    if (!tour) return;
    const url = `${window.location.origin}/tour/${tour.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this tour link", url);
    }
  };

  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-32 pb-24">
        <div className="container mx-auto px-6 max-w-[900px]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-minimal text-[#666666] mb-2 tracking-[0.2em]">ECHELON ADMIN</p>
              <h1 className="text-4xl font-display font-normal text-architectural">{tour.buyer_name}</h1>
              <p className="mt-2 text-xs text-muted-foreground">/tour/{tour.slug}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : saveState === "error" ? "Save failed" : ""}
              </span>
              <button
                onClick={() => void copyLink()}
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

          <section className="border border-[#D6D6D6] bg-white p-6 mb-10">
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className={labelClass}>Buyer name</label>
                <input
                  className={fieldClass}
                  value={tour.buyer_name}
                  onChange={(event) => setTourField("buyer_name", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Tour date</label>
                <input
                  type="date"
                  className={fieldClass}
                  value={tour.tour_date ?? ""}
                  onChange={(event) => setTourField("tour_date", event.target.value || null)}
                />
              </div>
              <div>
                <label className={labelClass}>City or area</label>
                <input
                  className={fieldClass}
                  value={tour.area ?? ""}
                  onChange={(event) => setTourField("area", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Co-agent name</label>
                <input
                  className={fieldClass}
                  value={tour.co_agent_name ?? ""}
                  onChange={(event) => setTourField("co_agent_name", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Start location</label>
                <input
                  className={fieldClass}
                  value={tour.start_location ?? ""}
                  onChange={(event) => setTourField("start_location", event.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>Start time</label>
                <input
                  className={fieldClass}
                  placeholder="9:45 AM"
                  value={tour.start_time ?? ""}
                  onChange={(event) => setTourField("start_time", event.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Intro message to the buyer</label>
                <textarea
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
                Stops <span className="text-sm text-muted-foreground">({stops.length})</span>
              </h2>
              <button onClick={addStop} className="text-minimal border border-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors">
                + ADD STOP
              </button>
            </div>

            <div className="space-y-4">
              {stops.map((stop, index) => (
                <div
                  key={stop.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => dragIndex !== null && reorderStops(dragIndex, index)}
                  className="border border-[#D6D6D6] bg-white"
                >
                  <div
                    draggable
                    onDragStart={() => setDragIndex(index)}
                    onDragEnd={() => setDragIndex(null)}
                    className="flex cursor-grab items-center justify-between border-b border-[#D6D6D6] bg-[#F4F4F4] px-4 py-2.5"
                  >
                    <span className="text-[11px] uppercase tracking-[0.18em] text-[#666666]">
                      Stop {String(index + 1).padStart(2, "0")}
                    </span>
                    <button
                      onClick={() => removeStop(stop.id)}
                      className="text-[11px] uppercase tracking-[0.16em] text-[#666666] hover:text-[#303030]"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="p-4 grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className={labelClass}>Address</label>
                      <input
                        className={fieldClass}
                        placeholder="123 Main St, Austin, TX"
                        value={stop.address}
                        onChange={(event) => setStopField(stop.id, "address", event.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Arrival time or window</label>
                      <input
                        className={fieldClass}
                        placeholder="10:15 AM or 10:15-10:45 AM"
                        value={stop.arrival_time ?? ""}
                        onChange={(event) => setStopField(stop.id, "arrival_time", event.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>MLS number</label>
                      <input
                        className={fieldClass}
                        value={stop.mls_number ?? ""}
                        onChange={(event) => setStopField(stop.id, "mls_number", event.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>List price</label>
                      <input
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
                          className={fieldClass}
                          inputMode="decimal"
                          value={stop.beds ?? ""}
                          onChange={(event) => setStopField(stop.id, "beds", numberOr(event.target.value))}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Baths</label>
                        <input
                          className={fieldClass}
                          inputMode="decimal"
                          value={stop.baths ?? ""}
                          onChange={(event) => setStopField(stop.id, "baths", numberOr(event.target.value))}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Sq ft</label>
                        <input
                          className={fieldClass}
                          inputMode="numeric"
                          value={stop.sqft ?? ""}
                          onChange={(event) => setStopField(stop.id, "sqft", numberOr(event.target.value))}
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className={labelClass}>Main photo</label>
                      <div className="flex items-center gap-4">
                        {stop.photo_url && (
                          <img src={stop.photo_url} alt="" className="h-20 w-28 object-cover border border-[#D6D6D6]" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) void uploadPhoto(stop.id, file);
                            event.target.value = "";
                          }}
                          className="text-[13px] text-[#404040]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Why I included it (buyer sees this)</label>
                      <textarea
                        rows={3}
                        className={fieldClass}
                        value={stop.buyer_note ?? ""}
                        onChange={(event) => setStopField(stop.id, "buyer_note", event.target.value)}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Private agent note (buyer never sees this)</label>
                      <textarea
                        rows={3}
                        className={fieldClass}
                        value={stop.agent_note ?? ""}
                        onChange={(event) => setStopField(stop.id, "agent_note", event.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ))}

              {stops.length === 0 && (
                <p className="text-muted-foreground">No stops yet. Add the first home.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-display text-architectural mb-5">
              Buyer feedback <span className="text-sm text-muted-foreground">({feedback.length})</span>
            </h2>
            <div className="space-y-px bg-border">
              {feedback.map((entry) => {
                const stopIndex = stops.findIndex((stop) => stop.id === entry.stop_id);
                return (
                  <div key={entry.id} className="bg-white p-4">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm text-[#303030]">
                        <span className="uppercase tracking-[0.16em] text-[11px] text-[#666666]">
                          {entry.reaction === "love" ? "Loved it" : "Not for me"}
                        </span>
                        {stopIndex >= 0 && (
                          <span className="ml-3 text-[#303030]">
                            Stop {String(stopIndex + 1).padStart(2, "0")} · {stops[stopIndex].address}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-muted-foreground whitespace-nowrap">
                        {new Date(entry.created_at).toLocaleString()}
                      </p>
                    </div>
                    {entry.comment && <p className="mt-2 text-sm text-[#404040]">"{entry.comment}"</p>}
                  </div>
                );
              })}
              {feedback.length === 0 && <p className="bg-white p-4 text-muted-foreground">No feedback yet.</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminTourEditor;

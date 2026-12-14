import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";
import TourStopsMap, { type TourMapStop } from "@/components/TourStopsMap";
import {
  AGENT_PHONE,
  AGENT_PHONE_DISPLAY,
  directionsUrl,
  formatPrice,
  formatTourDate,
  routeUrl,
  type Tour,
  type TourStop,
} from "@/lib/tours";
import evCombinedAsset from "@/assets/engel-volkers-echelon-logo.png.asset.json";
import taylorPortrait from "@/assets/sell-taylor-portrait.webp.asset.json";
import { TOUR_SHARE_TITLE, homeCount, tourShareImageUrl, tourShareUrl } from "@/lib/tourSharing";

type Reaction = "love" | "pass";

const TourPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [tour, setTour] = useState<Tour | null>(null);
  const [stops, setStops] = useState<TourStop[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [reactions, setReactions] = useState<Record<string, Reaction | null>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setState("loading");

    (async () => {
      const { data: tourRow } = await supabase
        .from("tours")
        .select("*")
        .eq("slug", slug ?? "")
        .maybeSingle();

      if (!active) return;
      if (!tourRow) {
        setState("missing");
        return;
      }

      setTour(tourRow as Tour);

      const { data: stopRows } = await supabase
        .from("tour_stops")
        .select("*")
        .eq("tour_id", tourRow.id)
        .order("display_order", { ascending: true });

      if (!active) return;
      setStops((stopRows as TourStop[]) ?? []);
      setState("ready");
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  const submitFeedback = async (stop: TourStop) => {
    const reaction = reactions[stop.id];
    if (!reaction || sent[stop.id]) return;

    setSaving(stop.id);
    const { error } = await supabase.from("tour_feedback").insert({
      tour_id: stop.tour_id,
      stop_id: stop.id,
      reaction,
      comment: (comments[stop.id] ?? "").trim() || null,
    });
    setSaving(null);

    if (!error) {
      setSent((previous) => ({ ...previous, [stop.id]: true }));
    }
  };

  const mapStops: TourMapStop[] = stops
    .filter((stop) => stop.lat != null && stop.lng != null)
    .map((stop) => ({ id: stop.id, lat: stop.lat as number, lng: stop.lng as number }));

  const metaTitle = TOUR_SHARE_TITLE;

  return (
    <div className="min-h-screen bg-white">
      <SEOHead fullTitle={metaTitle} ogTitle={metaTitle} description={`${homeCount(stops.length)}, selected by Taylor Sherwood. Echelon Property Group.`} canonical={slug ? tourShareUrl(slug) : undefined} ogImage={slug && stops[0]?.photo_url ? tourShareImageUrl(slug) : undefined} omitSocialImage={!stops[0]?.photo_url} noindex />

      <div className="mx-auto w-full max-w-[680px] px-6">
        <header className="flex items-center justify-between border-b border-[#D6D6D6] py-5">
          <Link to="/" aria-label="Echelon Property Group home">
            <img
              src={evCombinedAsset.url}
              alt="Echelon Property Group, Engel and Völkers Austin"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <span className="text-[10px] uppercase tracking-[0.22em] text-[#666666]">Private tour</span>
        </header>

        {state === "loading" && <p className="py-24 text-center text-sm text-[#666666]">Loading your tour…</p>}

        {state === "missing" && (
          <div className="py-24 text-center">
            <h1 className="font-display text-2xl text-[#262626]">This tour is not available</h1>
            <p className="mt-3 text-sm text-[#666666]">
              The link may have expired, or the tour has not been published yet.
            </p>
            <Link
              to="/"
              className="mt-8 inline-flex items-center justify-center border border-[#303030] px-6 py-3 text-[11px] uppercase tracking-[0.18em] text-[#303030]"
            >
              Return home
            </Link>
          </div>
        )}

        {state === "ready" && tour && (
          <>
            <section className="pt-10 pb-8">
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#666666]">Your tour</p>
              <h1 className="mt-3 font-display text-3xl leading-tight text-[#262626] md:text-[42px]">
                {tour.buyer_name}
              </h1>

              <p className="mt-3 text-[13px] text-[#404040]">
                {[formatTourDate(tour.tour_date), tour.area, `${stops.length} ${stops.length === 1 ? "home" : "homes"}`]
                  .filter(Boolean)
                  .join("  ·  ")}
              </p>

              {(tour.start_location || tour.start_time) && (
                <p className="mt-1 text-[13px] text-[#666666]">
                  {[tour.start_time, tour.start_location].filter(Boolean).join("  ·  ")}
                </p>
              )}

              {tour.intro_message && (
                <p className="mt-6 text-[15px] leading-relaxed text-[#404040]">{tour.intro_message}</p>
              )}

              {stops.length > 0 && (
                <a
                  href={routeUrl(stops, tour.start_location)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center justify-center bg-[#303030] px-7 py-3 text-[11px] uppercase tracking-[0.18em] text-white"
                >
                  View the full route
                </a>
              )}
            </section>

            {mapStops.length > 0 && (
              <section className="pb-10">
                <TourStopsMap stops={mapStops} height={300} />
              </section>
            )}

            <section className="border-t border-[#D6D6D6] pt-2">
              {stops.map((stop, index) => {
                const reaction = reactions[stop.id] ?? null;
                const isSent = !!sent[stop.id];
                const specs = [
                  stop.beds != null ? `${stop.beds} beds` : "",
                  stop.baths != null ? `${stop.baths} baths` : "",
                  stop.sqft != null ? `${stop.sqft.toLocaleString("en-US")} sq ft` : "",
                ].filter(Boolean);

                return (
                  <article key={stop.id} className="border-b border-[#D6D6D6] py-9">
                    <div className="flex items-start gap-4">
                      <span className="font-display text-[26px] leading-none text-[#262626]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h2 className="font-display text-xl leading-snug text-[#262626]">{stop.address}</h2>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#666666]">
                          {[
                            stop.showing_date ? formatTourDate(stop.showing_date) : "",
                            stop.arrival_time,
                            stop.mls_number ? `MLS ${stop.mls_number}` : "",
                          ].filter(Boolean).join("  ·  ")}
                        </p>
                      </div>
                    </div>

                    {stop.photo_url && (
                      <img
                        src={stop.photo_url}
                        alt={stop.address}
                        className="mt-5 aspect-[4/3] w-full object-cover"
                      />
                    )}

                    <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
                      {stop.list_price != null && (
                        <p className="font-display text-[22px] text-[#262626]">{formatPrice(stop.list_price)}</p>
                      )}
                      {specs.length > 0 && <p className="text-[13px] text-[#666666]">{specs.join("  ·  ")}</p>}
                    </div>

                    {stop.buyer_note && (
                      <p className="mt-4 border-l border-[#E60000] pl-4 text-[15px] leading-relaxed text-[#404040]">
                        {stop.buyer_note}
                      </p>
                    )}

                    <a
                      href={directionsUrl(stop.address)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center justify-center border border-[#303030] px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#303030]"
                    >
                      Get directions
                    </a>

                    <div className="mt-6">
                      {isSent ? (
                        <p className="text-[13px] text-[#404040]">Thank you. Your notes are with your advisor.</p>
                      ) : (
                        <>
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#666666]">
                            How did this one feel?
                          </p>
                          <div className="mt-3 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setReactions((previous) => ({ ...previous, [stop.id]: "love" }))}
                              className={`inline-flex items-center gap-2 border px-5 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                                reaction === "love"
                                  ? "border-[#303030] bg-[#303030] text-white"
                                  : "border-[#D6D6D6] text-[#404040]"
                              }`}
                            >
                              Loved it
                            </button>
                            <button
                              type="button"
                              onClick={() => setReactions((previous) => ({ ...previous, [stop.id]: "pass" }))}
                              className={`inline-flex items-center gap-2 border px-5 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                                reaction === "pass"
                                  ? "border-[#303030] bg-[#303030] text-white"
                                  : "border-[#D6D6D6] text-[#404040]"
                              }`}
                            >
                              Not for me
                            </button>
                          </div>

                          <textarea
                            value={comments[stop.id] ?? ""}
                            onChange={(event) =>
                              setComments((previous) => ({ ...previous, [stop.id]: event.target.value }))
                            }
                            placeholder="Add a short note (optional)"
                            maxLength={500}
                            rows={2}
                            className="mt-3 w-full border border-[#D6D6D6] bg-white px-4 py-3 text-[14px] text-[#303030] outline-none placeholder:text-[#999999] focus:border-[#303030]"
                          />

                          <button
                            type="button"
                            disabled={!reaction || saving === stop.id}
                            onClick={() => void submitFeedback(stop)}
                            className="mt-3 inline-flex items-center justify-center bg-[#303030] px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] text-white disabled:opacity-40"
                          >
                            {saving === stop.id ? "Sending…" : "Send note"}
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}

              {stops.length === 0 && (
                <p className="py-16 text-center text-sm text-[#666666]">
                  This tour has no homes added yet.
                </p>
              )}
            </section>

            <footer className="pb-16 pt-10 text-center">
              <img
                src={taylorPortrait.url}
                alt="Taylor Sherwood"
                className="mx-auto h-20 w-20 rounded-full object-cover"
              />
              <p className="mt-4 font-display text-lg text-[#262626]">Taylor Sherwood</p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                Founder, Echelon Property Group | Engel and Völkers Austin
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <a
                  href={`tel:${AGENT_PHONE}`}
                  className="inline-flex items-center justify-center bg-[#303030] px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] text-white"
                >
                  Call
                </a>
                <a
                  href={`sms:${AGENT_PHONE}`}
                  className="inline-flex items-center justify-center border border-[#303030] px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] text-[#303030]"
                >
                  Text
                </a>
              </div>
              <p className="mt-4 text-[12px] text-[#666666]">{AGENT_PHONE_DISPLAY}</p>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};

export default TourPage;

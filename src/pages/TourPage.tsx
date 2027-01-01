import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";
import TourItinerary from "@/components/tours/TourItinerary";
import { type Tour, type TourStop } from "@/lib/tours";
import { tourAgentName, type TourAgent } from "@/lib/tourAgent";
import evLogo from "@/assets/teamlogo-EchelonPropertyGroup.png.asset.json";
import { TOUR_SHARE_TITLE, homeCount, tourShareImageUrl, tourShareUrl } from "@/lib/tourSharing";

export default function TourPage() {
  const { slug } = useParams<{ slug: string }>();
  const query = useQuery({
    queryKey: ["buyer-tour", slug], retry: false,
    queryFn: async () => {
      const { data: tour, error } = await supabase.from("tours").select("*").eq("slug", slug || "").maybeSingle();
      if (error) throw error;
      if (!tour || tour.archived) return null;
      // Private agent notes are not even requested on the buyer page.
      const { data: stops, error: stopsError } = await supabase.from("tour_stops")
        .select("id,tour_id,display_order,address,arrival_time,showing_date,list_price,beds,baths,sqft,mls_number,photo_url,buyer_note,lat,lng")
        .eq("tour_id", tour.id).order("display_order").order("id");
      if (stopsError) throw stopsError;
      let agent: TourAgent | null = null;
      if (tour.agent_id) {
        const { data: agentRow, error: agentError } = await supabase.from("tour_agent_profiles")
          .select("user_id,full_name,title,email,phone,headshot_url,instagram_url,linkedin_url")
          .eq("user_id", tour.agent_id).maybeSingle();
        if (agentError) throw agentError;
        agent = (agentRow as TourAgent | null) ?? null;
      }
      return { tour: tour as Tour, stops: (stops || []) as TourStop[], agent };
    },
  });
  const tour = query.data?.tour, stops = query.data?.stops || [];
  const agentName = tourAgentName(query.data?.agent);
  return <div className="tour-page bg-background">
    <SEOHead fullTitle={TOUR_SHARE_TITLE} ogTitle={TOUR_SHARE_TITLE} description={`${homeCount(stops.length)}, selected by ${agentName}. Echelon Property Group.`} canonical={slug ? tourShareUrl(slug) : undefined} ogImage={slug && stops[0]?.photo_url ? tourShareImageUrl(slug) : undefined} omitSocialImage={!stops[0]?.photo_url} noindex />
    <header className="tour-page-header"><Link to="/" aria-label="Echelon Property Group home"><img src={evLogo.url} alt="Engel & Völkers Echelon Property Group" width={2421} height={430} /></Link><span>Private tour</span></header>
    {query.isPending ? <p className="py-24 text-center text-muted-foreground">Loading your tour…</p> : tour ? <TourItinerary tour={tour} stops={stops} agent={query.data?.agent} /> : <div className="mx-auto max-w-xl px-6 py-24 text-center"><h1 className="font-display text-3xl text-foreground">This tour is not available</h1><p className="mt-4 text-sm text-muted-foreground">{query.isError ? "We could not load this tour. Please refresh or contact Echelon Property Group." : "The link may have expired, or the tour has not been published yet."}</p><Link to="/" className="mt-8 inline-block border border-border px-6 py-3 text-sm">Return home</Link></div>}
  </div>;
}

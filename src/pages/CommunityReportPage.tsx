import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CommunityRecord } from "@/types/community";
import { toCommunityRecord } from "@/lib/communityCoerce";
import { loadAdminCommunity } from "@/lib/adminCommunity";
import { useAuth } from "@/hooks/useAuth";
import { getCachedUnlock } from "@/lib/communityUnlock";
import Navigation from "@/components/Navigation";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, {
  createFAQSchema,
  createBreadcrumbSchema,
  createPlaceSchema,
} from "@/components/SchemaMarkup";
import CommunityGate from "@/components/community-report/CommunityGate";
import StickyReportNav from "@/components/community-report/StickyReportNav";
import LocalHighlightsPanel from "@/components/community-report/LocalHighlightsPanel";
import DemographicsPanel from "@/components/community-report/DemographicsPanel";
import SchoolsPanel from "@/components/community-report/SchoolsPanel";
import TransitPanel from "@/components/community-report/TransitPanel";
import MarketSnapshot from "@/components/community-report/MarketSnapshot";
import AboutBlock from "@/components/AboutBlock";

const Footer = lazy(() => import("@/components/Footer"));
const RealScoutListings = lazy(() => import("@/components/RealScoutListings"));

const SITE_URL = "https://www.echelonpropertygroup.com";

// Public teaser columns, these are the only `communities` columns granted to
// anon. Gated columns (full_overview, demographics, market_stats, schools,
// transit, our_take, local_highlights) come from the get-community-report
// edge function after server-side verification.
const TEASER_COLUMNS =
  "id, slug, name, city, county, hero_image_url, hero_overlay_opacity, tagline, teaser_summary, highlights, faqs, related_communities, sort_order, published, seo_title, meta_description, canonical_url, gate_enabled, gate_headline, gate_subheadline, thank_you_message, updated_at";

const CommunityReportPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { isAdmin, loading: authLoading } = useAuth();
  const [community, setCommunity] = useState<CommunityRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlockedState] = useState(false);

  useEffect(() => {
    if (!slug || authLoading) return;
    let cancelled = false;
    setLoading(true);
    const query = isAdmin ? loadAdminCommunity(slug).then((data) => ({ data })) : supabase
      .from("communities")
      .select(TEASER_COLUMNS)
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    Promise.resolve(query).then(({ data }) => {
        if (cancelled) return;
        const teaser = data ? toCommunityRecord(data) : null;
        // Only trust a saved report while the community is still published.
        setCommunity(teaser);
        setUnlockedState(isAdmin);
        setLoading(false);
        if (teaser && !isAdmin) {
          getCachedUnlock(slug).then((cached) => {
            if (cancelled || !cached) return;
            setCommunity(cached);
            setUnlockedState(true);
          });
        }
      }).catch(() => {
        if (cancelled) return;
        setCommunity(null);
        setUnlockedState(false);
        setLoading(false);
      });

    const onUnlock = (e: Event) => {
      const detail = (e as CustomEvent<{ slug?: string; community?: CommunityRecord }>).detail;
      if (detail?.slug === slug && detail.community) {
        setCommunity(detail.community);
        setUnlockedState(true);
      }
    };
    window.addEventListener("echelon:community-unlocked", onUnlock as EventListener);
    return () => {
      cancelled = true;
      window.removeEventListener("echelon:community-unlocked", onUnlock as EventListener);
    };
  }, [slug, isAdmin, authLoading]);

  const navItems = useMemo(() => {
    if (!community) return [];
    const items = [
      { id: "overview", label: "Overview" },
      { id: "highlights", label: "Highlights" },
      { id: "local", label: "Local" },
      { id: "market", label: "Market" },
      { id: "demographics", label: "Demographics" },
      { id: "schools", label: "Schools" },
      { id: "transit", label: "Walkability" },
    ];
    if (community.slug !== "westlake-hills") {
      items.push({ id: "homes", label: "Homes" });
    }
    items.push({ id: "take", label: "Echelon Property Group's Take" });
    return items;
  }, [community]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-40 pb-32 text-center text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="pt-40 pb-32 text-center">
          <h1 className="text-4xl font-display text-architectural mb-4">Report Not Available</h1>
          <Link to="/communities" className="text-minimal text-foreground hover:text-muted-foreground">
            ← BACK TO COMMUNITIES
          </Link>
        </div>
      </div>
    );
  }

  const showFullReport = !community.gate_enabled || unlocked;
  const canonical = community.canonical_url || `${SITE_URL}/communities/${community.slug}/report`;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={community.seo_title || `${community.name} Community Report | Echelon Property Group`}
        description={
          community.meta_description ||
          `Inside look at ${community.name}: market trends, schools, demographics, and current listings.`
        }
        canonical={canonical}
      />
      {community.faqs?.length > 0 && <SchemaMarkup schema={createFAQSchema(community.faqs)} />}
      <SchemaMarkup
        schema={createPlaceSchema({
          name: community.name,
          slug: `${community.slug}/report`,
          description: community.meta_description || community.tagline || "",
        })}
      />
      <SchemaMarkup
        schema={createBreadcrumbSchema([
          { name: "Home", url: `${SITE_URL}/` },
          { name: "Communities", url: `${SITE_URL}/communities` },
          { name: `${community.name} Report`, url: canonical },
        ])}
      />
      <Navigation />

      {/* HERO */}
      <section className="relative pt-32 md:pt-40 pb-16 md:pb-24">
        {community.hero_image_url && (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${community.hero_image_url})` }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, hsl(var(--foreground)) 0%, hsl(var(--foreground)) 55%, hsl(var(--foreground)) 100%)",
              }}
              aria-hidden="true"
            />
          </>
        )}
        <div className="relative container mx-auto px-6">
          <div className="max-w-4xl">
            <Link
              to="/communities"
              className={`inline-block text-minimal mb-8 transition-colors duration-300 ${
                community.hero_image_url
                  ? "text-background/80 hover:text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              ← ALL COMMUNITIES
            </Link>
            <p className={`text-minimal mb-4 tracking-[0.2em] ${community.hero_image_url ? "ink-on-dark-soft" : "text-gold"}`}>
              COMMUNITY GUIDE • {community.city.toUpperCase()}
              {community.county ? ` • ${community.county.toUpperCase()}` : ""}
            </p>
            <h1
              className={`text-4xl sm:text-5xl md:text-7xl font-display font-normal mb-6 ${
                community.hero_image_url ? "text-background" : "text-architectural"
              }`}
              style={
                community.hero_image_url
                  ? { textShadow: "0 2px 24px hsl(var(--foreground)), 0 1px 4px hsl(var(--foreground))" }
                  : undefined
              }
            >
              {community.name}
            </h1>
            {community.tagline && (
              <p
                className={`text-lg md:text-xl max-w-2xl leading-relaxed ${
                  community.hero_image_url ? "text-background/95" : "text-muted-foreground"
                }`}
                style={
                  community.hero_image_url
                    ? { textShadow: "0 1px 12px hsl(var(--foreground))" }
                    : undefined
                }
              >
                {community.tagline}
              </p>
            )}
            {community.updated_at && (
              <p
                className={`mt-8 text-[11px] tracking-[0.2em] uppercase ${
                  community.hero_image_url ? "text-background/60" : "text-muted-foreground"
                }`}
              >
                {"\n"}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* GATE (locked state) */}
      {!showFullReport && (
        <>
          <section className="py-16 md:py-24">
            <div className="container mx-auto px-6">
              <div className="max-w-4xl mx-auto">
                {community.teaser_summary && (
                  <div className="space-y-4 mb-12">
                    {community.teaser_summary.split("\n\n").map((p, i) => (
                      <p key={i} className="text-lg text-muted-foreground leading-relaxed">
                        {p.trim()}
                      </p>
                    ))}
                  </div>
                )}
                <div className="border border-border p-8 bg-secondary">
                  <p className="text-sm text-muted-foreground mb-3 tracking-wider">INSIDE THE FULL REPORT</p>
                  <ul className="grid sm:grid-cols-2 gap-3 text-foreground">
                    <li>• Full neighborhood overview</li>
                    <li>• Curated local highlights</li>
                    <li>• Demographics</li>
                    <li>• Schools by level</li>
                    <li>• Walk / Bike / Transit scores</li>
                    <li>• Current listings via RealScout</li>
                    <li>• Echelon Property Group's Take</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>
          <CommunityGate
            slug={community.slug}
            communityName={community.name}
            headline={community.gate_headline || `Unlock the full ${community.name} report`}
            subheadline={
              community.gate_subheadline ||
              "Market trends, schools, demographics, and current listings, delivered instantly."
            }
            thankYouMessage={community.thank_you_message || ""}
            onUnlock={() => setUnlockedState(true)}
          />
        </>
      )}

      {/* FULL REPORT */}
      {showFullReport && (
        <>
          <StickyReportNav items={navItems} />
          <article className="pb-24">
            <div className="container mx-auto px-6">
              <div className="max-w-4xl mx-auto space-y-20 pt-16 md:pt-20">
                <section id="overview" className="scroll-mt-32">
                  <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6">
                    Overview of {community.name}
                  </h2>
                  {community.full_overview ? (
                    <div className="space-y-4">
                      {community.full_overview.split("\n\n").map((p, i) => (
                        <p key={i} className="text-muted-foreground leading-relaxed">
                          {p.trim()}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground italic leading-relaxed">
                      Overview content for {community.name}, populate via admin to replace this placeholder.
                    </p>
                  )}
                </section>

                <section id="highlights" className="scroll-mt-32">
                  <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-2">
                    What Makes It Special
                  </h2>
                  <p className="text-sm text-muted-foreground mb-8">
                    {community.highlights?.length > 0
                      ? "Curated by Echelon Property Group."
                      : "Add 4 highlights via admin to populate. Showing placeholder layout."}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-px bg-border">
                    {(community.highlights?.length > 0
                      ? community.highlights.slice(0, 4)
                      : [
                          { title: "Highlight One", description: "Add a defining feature of this community." },
                          { title: "Highlight Two", description: "Describe what sets this neighborhood apart." },
                          { title: "Highlight Three", description: "Note a key amenity, view, or lifestyle perk." },
                          { title: "Highlight Four", description: "Round out with a fourth distinguishing detail." },
                        ]
                    ).map((h, i) => {
                      const isPlaceholder = !(community.highlights?.length > 0);
                      return (
                        <div key={i} className="bg-background p-8">
                          <p
                            className={`text-minimal mb-3 tracking-[0.15em] ${
                              isPlaceholder ? "text-gold/60" : "text-gold"
                            }`}
                          >
                            {h.title.toUpperCase()}
                          </p>
                          <p
                            className={`leading-relaxed ${
                              isPlaceholder ? "text-muted-foreground italic" : "text-muted-foreground"
                            }`}
                          >
                            {h.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section id="local" className="scroll-mt-32">
                  <LocalHighlightsPanel
                    highlights={community.local_highlights || []}
                    communityName={community.name}
                  />
                </section>

                <section id="market" className="scroll-mt-32">
                  <MarketSnapshot stats={community.market_stats} communityName={community.name} />
                </section>

                <section id="demographics" className="scroll-mt-32">
                  <DemographicsPanel demographics={community.demographics} />
                </section>

                <section id="schools" className="scroll-mt-32">
                  <SchoolsPanel schools={community.schools} />
                </section>

                <section id="transit" className="scroll-mt-32">
                  <TransitPanel transit={community.transit} />
                </section>

                {community.slug !== "westlake-hills" && (
                  <section id="homes" className="scroll-mt-32">
                    <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-2">
                      Current Listings in {community.name}
                    </h2>
                    <p className="text-sm text-muted-foreground mb-6">
                      Live inventory from MLS, curated through Echelon Property Group's RealScout integration.
                    </p>
                    <Suspense
                      fallback={
                        <div className="min-h-[200px] flex items-center justify-center text-muted-foreground">
                          Loading listings…
                        </div>
                      }
                    >
                      <RealScoutListings
                        heading={`${community.name.toUpperCase()} INVENTORY`}
                        subheading="Available Now"
                        title="Currently Available"
                        listingStatus="For Sale"
                      />
                    </Suspense>
                  </section>
                )}

                <section id="take" className="scroll-mt-32">
                  {community.our_take ? (
                    <div className="border-l-4 border-gold pl-8">
                      <p className="text-minimal text-gold mb-4 tracking-[0.2em]">ECHELON'S TAKE</p>
                      <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6">
                        Our Read on {community.name}
                      </h2>
                      <div className="space-y-4">
                        {community.our_take.split("\n\n").map((p, i) => (
                          <p key={i} className="text-foreground leading-relaxed text-lg font-light">
                            {p.trim()}
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="border-l-4 border-gold/40 pl-8">
                      <p className="text-minimal text-gold mb-4 tracking-[0.2em]">ECHELON'S TAKE</p>
                      <p className="text-muted-foreground italic leading-relaxed">
                        Our read on {community.name} is being updated. Reach out for the most current
                        perspective from the team.
                      </p>
                    </div>
                  )}
                </section>

                {community.related_communities?.length > 0 && (
                  <section>
                    <h2 className="text-2xl md:text-3xl font-display font-normal text-architectural mb-6">
                      Related Communities
                    </h2>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {community.related_communities.map((rel) => (
                        <Link
                          key={rel}
                          to={`/communities/${rel}`}
                          className="border border-border p-6 hover:border-gold transition-colors text-foreground hover:text-gold text-minimal"
                        >
                          → {rel.replace(/-/g, " ").toUpperCase()}
                        </Link>
                      ))}
                    </div>
                  </section>
                )}

                {community.faqs?.length > 0 && (
                  <section>
                    <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-8">
                      Frequently Asked Questions
                    </h2>
                    <div className="space-y-6">
                      {community.faqs.map((faq, i) => (
                        <div key={i} className="border-b border-border pb-6">
                          <h3 className="text-lg font-medium text-foreground mb-2">{faq.question}</h3>
                          <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Methodology / data note */}
                <section className="border-t border-border pt-8">
                  <p className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground mb-3">
                    Report Methodology
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
                    Sections are curated by Echelon Property Group using a combination of public
                    market data, US Census figures, MLS-aggregated area data, and on-the-ground
                    knowledge from active representation in {community.name}. Individual sold
                    transaction prices are not displayed. Specific property valuations are provided
                    privately on request.
                  </p>
                </section>

                {/* CTAs */}
                <section className="text-center py-12 bg-secondary -mx-6 px-6">
                  <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-4">
                    Ready to explore {community.name}?
                  </h2>
                  <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                    Whether you are buying, selling, or considering an off-market opportunity,
                    Echelon Property Group can help you act with full information.
                  </p>
                  <div className="flex flex-wrap justify-center gap-4">
                    <Link
                      to="/contact"
                      className="text-minimal bg-primary text-primary-foreground hover:bg-gold hover:text-foreground px-8 py-4 transition-colors"
                    >
                      CONTACT ECHELON
                    </Link>
                    <Link
                      to="/off-market-real-estate-austin"
                      className="text-minimal border border-foreground text-foreground hover:bg-foreground hover:text-background px-8 py-4 transition-colors"
                    >
                      OFF-MARKET ACCESS
                    </Link>
                  </div>
                </section>
              </div>
            </div>
          </article>
        </>
      )}

      <AboutBlock />
      <Suspense fallback={<div className="min-h-[100px]" />}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default CommunityReportPage;

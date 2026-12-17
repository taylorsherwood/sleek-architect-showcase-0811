import { lazy, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import CommunityGuideCTA from "@/components/CommunityGuideCTA";
import CommunityBoundaryMap from "@/components/CommunityBoundaryMap";
import InlineCommunityReport from "@/components/community-report/InlineCommunityReport";
import LockedReportPreview from "@/components/community-report/LockedReportPreview";
import MidPageCTABand from "@/components/community-report/MidPageCTABand";
import { useParams, Link } from "react-router-dom";
import AliasRedirect from "@/components/AliasRedirect";
import Navigation from "@/components/Navigation";
import NeighborhoodMedian from "@/components/NeighborhoodMedian";
import { neighborhoodPriceSummary } from "@/data/neighborhoodStats";

// Slugs whose old LiveBy CommunityGuideCTA is replaced inline by the new
// CMS-driven gated report (teaser + gate + full unlocked content).
const GATED_REPORT_SLUGS = new Set<string>(["westlake-hills"]);
const Footer = lazy(() => import("@/components/Footer"));
import LandCrossLinks from "@/components/LandCrossLinks";

// Communities where land & ranch / development advisory is geographically relevant
const LAND_CROSSLINK_SLUGS = new Set<string>([
  "dripping-springs",
  "bee-cave",
  "lakeway",
  "fredericksburg",
  "johnson-city",
  "liberty-hill",
  "georgetown",
  "bastrop",
  "kyle",
  "san-marcos",
  "wimberley",
  "spicewood",
  "marble-falls",
  "leander",
]);

const AgentIntelMarketSnapshot = lazy(() => import("@/components/market-intel/AgentIntelMarketSnapshot"));
const MarketBalanceGauge = lazy(() => import("@/components/market-intel/MarketBalanceGauge"));

// Slugs that receive the editorial AgentIntel market pulse module, a
// localized extension of /market-intelligence. Kept as a set so additional
// luxury markets can opt in without further page-level conditionals.
const AGENTINTEL_PULSE_SLUGS = new Set<string>(["barton-creek"]);
import AboutBlock from "@/components/AboutBlock";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { createFAQSchema, createBreadcrumbSchema, createPlaceSchema } from "@/components/SchemaMarkup";
import { communityPages } from "@/data/communityData";
import { autoLink } from "@/lib/autoLinker";
import CommunityListingAlert from "@/components/community/CommunityListingAlert";
import CommunityNextSteps from "@/components/community/CommunityNextSteps";

const SITE_URL = "https://www.echelonpropertygroup.com";

/* Neighborhood Insights, contextual blog links per community */
const neighborhoodInsights: Record<string, { title: string; description: string; href: string }[]> = {
  "tarrytown": [
    { title: "Tarrytown vs Bryker Woods", description: "How these two iconic 78703 neighborhoods compare for lifestyle, pricing, and long-term value.", href: "/blog/tarrytown-vs-bryker-woods" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Tarrytown ranks among Austin's most desirable addresses.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "westlake-hills": [
    { title: "Closing Costs in Texas: 2026 Austin Buyer's Guide", description: "A worked 78746 purchase example with title premiums, Eanes ISD tax reserves and seller credits.", href: "/blog/closing-costs-in-texas" },
    { title: "Austin vs San Antonio for Homebuyers", description: "Compare West Lake Hills with Alamo Heights, alongside city prices, property taxes and monthly payments.", href: "/blog/austin-vs-san-antonio" },
    { title: "Austin vs Dallas for Homebuyers", description: "Compare West Lake Hills with Dallas enclaves, alongside city prices, property taxes and ownership costs.", href: "/blog/austin-vs-dallas" },
    { title: "Is It a Good Time to Buy a House in Austin?", description: "Compare current prices, payments, and negotiating room before deciding whether to buy or wait.", href: "/blog/is-it-a-good-time-to-buy-a-house-in-austin" },
    { title: "Cost of Living in Austin: 2026 Data Guide", description: "Compare West Lake Hills housing costs with Austin, plus taxes, utilities, and an ownership budget.", href: "/blog/cost-of-living-in-austin" },
    { title: "Rollingwood vs West Lake Hills", description: "A side-by-side comparison of two premier west Austin neighborhoods.", href: "/blog/rollingwood-vs-westlake-hills" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Explore how West Lake Hills anchors Austin's luxury landscape.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "rollingwood": [
    { title: "Rollingwood vs West Lake Hills", description: "Compare proximity, lot sizes, and daily lifestyle between these two top communities.", href: "/blog/rollingwood-vs-westlake-hills" },
    { title: "Top Investment Neighborhoods in Austin", description: "Why Rollingwood's limited inventory drives exceptional long-term appreciation.", href: "/blog/top-investment-neighborhoods-austin" },
  ],
  "lake-austin": [
    { title: "Lake Austin vs Lake Travis", description: "Waterfront lifestyles compared, proximity, pricing, and daily experience.", href: "/blog/lake-austin-vs-lake-travis" },
    { title: "Best Waterfront Homes in Austin", description: "A comprehensive look at Austin's lakefront market and what drives value.", href: "/blog/best-waterfront-homes-austin" },
  ],
  "barton-creek": [
    { title: "Living in Barton Creek: What Luxury Buyers Should Know", description: "An insider's guide to country club lifestyle, Eanes ISD schools, and what makes Barton Creek a perennial luxury favorite.", href: "/blog/living-in-barton-creek-austin" },
    { title: "Luxury Lock-and-Leave in Governor's Hill", description: "Inside a fully reimagined residence in one of Barton Creek's most exclusive gated enclaves.", href: "/blog/2300-barton-creek-blvd" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Barton Creek fits within Austin's luxury real estate hierarchy.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "pemberton-heights": [
    { title: "What Makes Pemberton Heights So Desirable?", description: "Distinguished architecture, half-acre lots, and walk-to-downtown convenience in Austin's most prestigious central neighborhood.", href: "/blog/what-makes-pemberton-heights-desirable" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Pemberton Heights' distinguished architecture and central location.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "rob-roy": [
    { title: "Rob Roy: Inside Austin's Most Exclusive Gated Community", description: "Hilltop estates, panoramic views, and three distinct luxury enclaves in Austin's most private address.", href: "/blog/rob-roy-austin-gated-luxury" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Rob Roy's position among Austin's most exclusive addresses.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "bee-cave": [
    { title: "Best Neighborhoods Near Bee Cave", description: "An insider's guide to the communities surrounding Bee Cave, Lakeway, Spanish Oaks, Steiner Ranch, and more.", href: "/blog/best-neighborhoods-near-bee-cave" },
    { title: "Bee Cave vs Lakeway for Luxury Buyers", description: "A side-by-side comparison of two premier Hill Country communities.", href: "/blog/bee-cave-vs-lakeway-luxury-buyers" },
    { title: "Top Investment Neighborhoods in Austin", description: "Bee Cave's growth trajectory and Lake Travis ISD premium.", href: "/blog/top-investment-neighborhoods-austin" },
  ],
  "steiner-ranch": [
    { title: "Steiner Ranch: Family Living with Lake Austin Views", description: "A comprehensive guide to Austin's most amenity-rich master-planned community.", href: "/blog/steiner-ranch-lake-austin-family-living" },
    { title: "Best Neighborhoods Near Bee Cave", description: "Where Steiner Ranch sits within the Hill Country corridor west of Austin.", href: "/blog/best-neighborhoods-near-bee-cave" },
    { title: "Top Investment Neighborhoods in Austin", description: "Master-planned communities in Austin's luxury landscape.", href: "/blog/top-investment-neighborhoods-austin" },
  ],
  "lakeway": [
    { title: "Is It a Good Time to Buy a House in Austin?", description: "Compare current prices, payments, and negotiating room before deciding whether to buy or wait.", href: "/blog/is-it-a-good-time-to-buy-a-house-in-austin" },
    { title: "A Guide to Lakeway: Waterfront and Golf Course Living", description: "Everything buyers need to know about Lake Travis waterfront estates and resort-caliber living.", href: "/blog/guide-to-lakeway-waterfront-golf-living" },
    { title: "Bee Cave vs Lakeway for Luxury Buyers", description: "How Lakeway compares to its nearest Hill Country neighbor.", href: "/blog/bee-cave-vs-lakeway-luxury-buyers" },
    { title: "Best Neighborhoods Near Bee Cave", description: "How Lakeway fits into Austin's broader Hill Country corridor.", href: "/blog/best-neighborhoods-near-bee-cave" },
  ],
  "travis-heights": [
    { title: "Top Investment Neighborhoods in Austin", description: "Travis Heights' walkability and SoCo proximity make it a top investment play.", href: "/blog/top-investment-neighborhoods-austin" },
    { title: "Moving to Austin from California", description: "Why Travis Heights appeals to buyers relocating from coastal California.", href: "/blog/moving-to-austin-texas-from-california" },
  ],
  "downtown": [
    { title: "Austin vs Dallas for Homebuyers", description: "Compare core-city housing, living costs, jobs and commutes before choosing your Texas city.", href: "/blog/austin-vs-dallas" },
    { title: "Cost of Living in Austin: 2026 Data Guide", description: "Housing, property taxes, utilities, and city comparisons for an Austin relocation budget.", href: "/blog/cost-of-living-in-austin" },
    { title: "Austin Luxury Market Forecast", description: "What the data says about downtown Austin's condo market and pricing trajectory.", href: "/blog/austin-luxury-real-estate-market-forecast" },
    { title: "Moving to Austin, Complete Relocation Guide", description: "Downtown living, cost of living, and what to expect as a new Austin resident.", href: "/blog/moving-to-austin-texas-complete-relocation-guide" },
  ],
  "dripping-springs": [
    { title: "Top Investment Neighborhoods in Austin", description: "Dripping Springs sits on Austin's primary growth corridor, here's why investors are paying attention.", href: "/blog/top-investment-neighborhoods-austin" },
    { title: "Austin Property Taxes Explained", description: "How Hays County tax rates compare and what Hill Country buyers should know.", href: "/blog/austin-property-taxes-explained" },
  ],
  "texas-hill-country-estates": [
    { title: "Best Luxury Neighborhoods in Austin", description: "Ranch estates and vineyard properties in the Texas Hill Country.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "zilker-austin": [
    { title: "Tarrytown vs Bryker Woods", description: "How Zilker's closest neighbors compare for central Austin living.", href: "/blog/tarrytown-vs-bryker-woods" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Central Austin's most walkable neighborhoods and what makes them unique.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "spanish-oaks": [
    { title: "Best Neighborhoods Near Bee Cave", description: "How Spanish Oaks compares to other gated Hill Country communities west of Austin.", href: "/blog/best-neighborhoods-near-bee-cave" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Spanish Oaks fits within Austin's gated luxury communities.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Top Investment Neighborhoods in Austin", description: "Hill Country estate communities and their long-term value trajectory.", href: "/blog/top-investment-neighborhoods-austin" },
  ],
  "cat-mountain": [
    { title: "Best Luxury Neighborhoods in Austin", description: "How Cat Mountain and Northwest Hills serve Austin's luxury market.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Austin Luxury Market Forecast", description: "Market trends shaping pricing in Austin's western neighborhoods.", href: "/blog/austin-luxury-real-estate-market-forecast" },
  ],
  "clarksville": [
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Clarksville fits within Austin's walkable luxury landscape.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Tarrytown vs Bryker Woods", description: "How Clarksville's closest neighbors compare for central Austin living.", href: "/blog/tarrytown-vs-bryker-woods" },
  ],
  "lake-travis": [
    { title: "Lake Austin vs Lake Travis", description: "Waterfront lifestyles compared, proximity, pricing, and daily experience.", href: "/blog/lake-austin-vs-lake-travis" },
    { title: "Best Neighborhoods Near Bee Cave", description: "How Lake Travis-area communities compare across the Hill Country corridor.", href: "/blog/best-neighborhoods-near-bee-cave" },
    { title: "Best Waterfront Homes in Austin", description: "A comprehensive look at Austin's lakefront market and what drives value.", href: "/blog/best-waterfront-homes-austin" },
  ],
  "mueller": [
    { title: "Best Luxury Neighborhoods in Austin", description: "How Mueller's walkable urban design compares to Austin's traditional luxury neighborhoods.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Top Investment Neighborhoods in Austin", description: "Mueller's master-planned value proposition for investors.", href: "/blog/top-investment-neighborhoods-austin" },
  ],
  "hyde-park": [
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Hyde Park's historic character fits in Austin's luxury landscape.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Moving to Austin, Complete Relocation Guide", description: "What makes Hyde Park appealing for newcomers to Austin.", href: "/blog/moving-to-austin-texas-complete-relocation-guide" },
  ],
  "great-hills": [
    { title: "Best Luxury Neighborhoods in Austin", description: "Northwest Austin's established neighborhoods and their investment appeal.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Austin Luxury Market Forecast", description: "Market trends for northwest Austin's premier neighborhoods.", href: "/blog/austin-luxury-real-estate-market-forecast" },
  ],
  "balcones-park": [
    { title: "Best Luxury Neighborhoods in Austin", description: "How Balcones Park offers value in Austin's northwest corridor.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Top Investment Neighborhoods in Austin", description: "Large lots and renovation potential in northwest Austin.", href: "/blog/top-investment-neighborhoods-austin" },
  ],
  "bryker-woods": [
    { title: "Tarrytown vs Bryker Woods", description: "A detailed comparison of two iconic 78703 neighborhoods for lifestyle, pricing, and value.", href: "/blog/tarrytown-vs-bryker-woods" },
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Bryker Woods fits within Austin's central luxury landscape.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "east-austin": [
    { title: "Top Investment Neighborhoods in Austin", description: "Why East Austin's appreciation trajectory makes it one of Austin's top investment plays.", href: "/blog/top-investment-neighborhoods-austin" },
    { title: "Best Luxury Neighborhoods in Austin", description: "How East Austin's modern architecture is reshaping Austin's luxury landscape.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
  ],
  "old-enfield": [
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Old Enfield ranks among Austin's most prestigious addresses.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Tarrytown vs Bryker Woods", description: "How Old Enfield compares to its neighboring 78703 communities.", href: "/blog/tarrytown-vs-bryker-woods" },
  ],
  "davenport-ranch": [
    { title: "Best Luxury Neighborhoods in Austin", description: "Where Davenport Ranch ranks among Austin's gated luxury communities.", href: "/blog/best-luxury-neighborhoods-austin-texas" },
    { title: "Rollingwood vs West Lake Hills", description: "How Davenport Ranch compares to neighboring West Austin enclaves.", href: "/blog/rollingwood-vs-westlake-hills" },
  ],
};

function createCommunityPlaceSchema(community: { name: string; slug: string; metaDescription: string }) {
  return createPlaceSchema({
    name: community.name,
    slug: community.slug,
    description: community.metaDescription,
  });
}

/** Parses markdown-style [text](/url) links into React elements */
const parseInlineLinks = (text: string): React.ReactNode => {
  const source = text.match(/Median sale · [^.]+ · Source: Unlock MLS/);
  if (source?.index !== undefined) {
    return <>{parseInlineLinks(text.slice(0, source.index))}<span className="block text-xs text-muted-foreground">{source[0]}</span>{parseInlineLinks(text.slice(source.index + source[0].length))}</>;
  }
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;
  let key = 0;

  while ((match = linkRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const [, linkText, href] = match;
    parts.push(
      <Link key={key++} to={href} className="text-foreground underline decoration-[hsl(var(--gold)/0.4)] hover:text-[hsl(var(--gold))] transition-colors duration-300">
        {linkText}
      </Link>
    );
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : <>{parts}</>;
};

/** Renders markdown-like content: ### for H3, - for bullets, [text](/url) links, paragraphs split by \n\n.
 *  When `currentSlug` is provided, auto-links community names and key phrases. */
const ContentBlock = ({ text, currentSlug }: { text: string; currentSlug?: string }) => {
  // Apply auto-linking before parsing markdown
  const linked = currentSlug ? autoLink(text, currentSlug) : text;
  const blocks = linked.split('\n\n');
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        const trimmed = block.trim();
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={i} className="text-xl md:text-2xl font-display font-medium text-foreground mt-6 mb-2">
              {parseInlineLinks(trimmed.substring(4))}
            </h3>
          );
        }
        if (trimmed.startsWith('- ')) {
          const items = trimmed.split('\n').filter(l => l.trim().startsWith('- '));
          return (
            <ul key={i} className="list-disc list-inside space-y-1.5 text-muted-foreground leading-relaxed ml-2">
              {items.map((item, j) => (
                <li key={j}>{parseInlineLinks(item.trim().substring(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-muted-foreground leading-relaxed">{parseInlineLinks(trimmed)}</p>
        );
      })}
    </div>
  );
};

// Aliases that 301-style redirect to a single canonical slug.
// Use only for true duplicates (old URLs, casing variants).
const slugAliases: Record<string, string> = {
  "zilker": "zilker-austin",
  "downtown-austin-condos": "downtown",
  "downtown-austin": "downtown",
  "lake-travis-waterfront": "lake-travis",
  "westlake": "westlake-hills",
  "west-lake-hills": "westlake-hills",
};

// Distinct neighborhoods that share a single editorial record.
// Both URLs render the same data but each declares a SELF-referencing
// canonical so Google indexes them as their own pages (no merged slug).
const dataSlugAliases: Record<string, string> = {};

// Per-alias SEO + display overrides so pages that share editorial data
// still ship unique title/description/H1/intro copy.
const aliasOverrides: Record<
  string,
  {
    metaTitle: string;
    metaDescription: string;
    displayName: string;
    heroTitle: string;
    introHeading: string;
    introCopy: string;
  }
> = {};

const CommunityPage = () => {
  const { slug: rawSlug } = useParams<{ slug: string }>();
  const canonicalSlug = rawSlug ? slugAliases[rawSlug] : undefined;

  // Redirect alias slugs to canonical URL
  if (canonicalSlug) {
    return <AliasRedirect to={`/communities/${canonicalSlug}`} />;
  }

  const slug = rawSlug;
  const dataSlug = (rawSlug && dataSlugAliases[rawSlug]) || rawSlug;
  const override = rawSlug ? aliasOverrides[rawSlug] : undefined;

  const community = communityPages.find((c) => c.slug === dataSlug);

  if (!community) {
    return (
      <div className="min-h-screen bg-background">
        <SEOHead
          title="Community Not Found | Echelon Property Group"
          description="The community page you are looking for is not available. Browse Echelon Property Group's Austin luxury neighborhoods."
          noindex
        />
        <Navigation />
        <div className="pt-32 pb-32 text-center">
          <h1 className="text-4xl font-light text-architectural mb-4">Community Not Found</h1>
          <Link to="/communities" className="text-minimal text-foreground hover:text-muted-foreground">← BACK TO COMMUNITIES</Link>
        </div>
      </div>
    );
  }

  const related = communityPages.filter((c) => community.relatedCommunities.includes(c.slug));
  const existingFaqs = community.faqs;

  // Standardized FAQs for every community page
  const standardFaqs = [
    {
      question: `What is it like living in ${community.name} Austin?`,
      answer: `${community.name} is one of Austin's most desirable neighborhoods, offering a blend of luxury living, natural beauty, and convenient access to dining, entertainment, and outdoor recreation. Residents enjoy a high quality of life with strong community character and proximity to central Austin.`,
    },
    {
      question: `What are home prices in ${community.name}?`,
      answer: neighborhoodPriceSummary(community.slug),
    },
    {
      question: `Are there luxury homes in ${community.name}?`,
      answer: `Yes. ${community.name} features some of Austin's finest luxury properties, including custom-built estates, architecturally significant homes, and premium residences with high-end finishes and desirable lot positions.`,
    },
    {
      question: `What schools serve ${community.name}?`,
      answer: `${community.name} is served by highly regarded public and private schools in the Austin area. School zoning varies by address. Contact Echelon Property Group for specific school boundary information related to properties in ${community.name}.`,
    },
    {
      question: `Is ${community.name} a good investment area?`,
      answer: `${community.name} has demonstrated strong long-term appreciation driven by limited inventory, high demand, and Austin's continued economic growth. The neighborhood remains a top choice for buyers seeking both lifestyle quality and investment value.`,
    },
  ];

  // Merge: existing FAQs first, then standardized ones (skip duplicates by question similarity)
  const existingQuestionLower = new Set(existingFaqs.map(f => f.question.toLowerCase()));
  const dedupedStandard = standardFaqs.filter(
    f => !existingQuestionLower.has(f.question.toLowerCase())
  );
  const allFaqs = [...existingFaqs, ...dedupedStandard];

  const heroImageSrc = community.heroImage || community.image;

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title={override?.metaTitle || community.metaTitle || `${community.name} Homes for Sale | Echelon Property Group`}
        description={
          override?.metaDescription ||
          community.metaDescription ||
          `${community.name} homes for sale in Austin TX. Browse listings, pricing trends, and neighborhood insights from Echelon Property Group.`
        }
        canonical={`/communities/${rawSlug}`}
      />
      {heroImageSrc && (
        <Helmet prioritizeSeoTags>
          {/* Preload the community hero image so the browser starts fetching it
              during HTML parse, before React hydrates. Critical for LCP. */}
          <link rel="preload" as="image" href={heroImageSrc} fetchPriority="high" />
        </Helmet>
      )}
      <SchemaMarkup schema={createFAQSchema(allFaqs)} />
      <SchemaMarkup schema={createCommunityPlaceSchema({ ...community, slug: rawSlug || community.slug })} />
      <SchemaMarkup schema={createBreadcrumbSchema([
        { name: "Home", url: `${SITE_URL}/` },
        { name: "Communities", url: `${SITE_URL}/communities` },
        { name: override?.displayName || community.name, url: `${SITE_URL}/communities/${rawSlug}` },
      ])} />
      <Navigation />

      {/* Hero */}
      <section className="pt-32 md:pt-36 pb-10">
        <div className="container mx-auto px-6">
          <div className="max-w-7xl mx-auto">
            <Link to="/communities" className="inline-block text-minimal text-muted-foreground hover:text-foreground transition-colors duration-300 mb-6">
              ← ALL COMMUNITIES
            </Link>
            <NeighborhoodMedian area={community.slug} className="text-minimal text-gold mb-3" />
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-architectural mb-6">
              {override?.heroTitle || community.heroTitle || `Homes for Sale in ${community.name}`}
            </h1>
          </div>
        </div>
      </section>

      {/* Hero Image */}
      {heroImageSrc && (
        <section className="pb-12">
          <div className="container mx-auto px-6">
            <div className="max-w-7xl mx-auto">
              <img
                src={heroImageSrc}
                alt={`Luxury homes in ${community.name} Austin Texas`}
                title={`${community.name} real estate, luxury homes for sale in Austin`}
                className="w-full aspect-[21/9] md:aspect-[24/9] object-cover"
                width={1280}
                height={480}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1280px"
                style={{ imageRendering: 'auto' }}
              />
            </div>
          </div>
        </section>
      )}


      <div className="h-4 md:h-6" />

      {/* Locked Private Market Report preview (gated slugs only), sits between
          hero and existing content. Adds visible metrics + blurred dataset
          preview that scrolls to the inline gate form below. */}
      {GATED_REPORT_SLUGS.has(community.slug) && (
        <LockedReportPreview
          slug={community.slug}
          communityName={community.name}
          formTargetId="unlock-report"
        />
      )}

      {/* Neighborhood Boundary Map, sits directly above the overview */}
      <CommunityBoundaryMap
        imageSrc={`/images/communities/${community.slug}-boundary.webp`}
        communityName={community.name}
      />

      {/* Content */}
      <article>
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            {override && (
              <section className="mb-12">
                <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6">
                  {override.introHeading}
                </h2>
                {override.introCopy.split("\n\n").map((para, i) => (
                  <p key={i} className="text-muted-foreground leading-relaxed mb-4">
                    {para}
                  </p>
                ))}
              </section>
            )}
            {/* Overview */}
            <section>
              <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6">
                {override ? `About ${community.name}` : `${community.name} Neighborhood Overview`}
              </h2>
              <ContentBlock text={community.overview} currentSlug={community.slug} />
            </section>
          </div>
        </div>
      </article>

      {/* Buyer / Seller Market Balance — rendered on every community page as
          the entry point to the intelligence module. Falls back gracefully to
          regional proxy data when the micro-market isn't indexed upstream. */}
      <Suspense fallback={<div className="min-h-[280px]" />}>
        <MarketBalanceGauge
          communityName={community.name}
          slug={community.slug}
        />
      </Suspense>

      {/* Editorial AgentIntel market pulse — a localized extension of
          /market-intelligence for ultra-luxury opt-in markets. Restrained,
          private-brief composition; no dashboard grids. */}
      {AGENTINTEL_PULSE_SLUGS.has(community.slug) && community.slug !== "barton-creek" && (
        <Suspense fallback={<div className="min-h-[320px]" />}>
          <AgentIntelMarketSnapshot
            marketName="Southwest Austin"
            fallbackMarketName="Austin Metro"
            eyebrow="Barton Creek Market Pulse"
            title="Barton Creek · Market Brief"
            heroMetric="median_sales_price"
            supportingMetrics={[
              "months_of_inventory",
              "median_days_on_market",
              "sales_to_list_ratio",
            ]}
            duration="1_month"
            dataNote="Figures reflect the Southwest Austin regional dataset, the closest public proxy for the Barton Creek submarket. Off-market and country-club transactions inside the gates are not captured in this index and are tracked separately within our private network."
            commentary="Inventory inside the gates remains structurally thin, and qualified buyers continue to compete for a narrow band of trophy positions. Pricing has held firm at the upper tier, with negotiation leverage favoring well-prepared sellers on architecturally distinct estates. A meaningful share of Barton Creek activity is transacted privately, never reaching public inventory, which continues to compress visible supply and reward relationship-led access."
          />
        </Suspense>
      )}



      {/* Gated Insider Report (replaces the old LiveBy guide for migrated slugs) */}
      {GATED_REPORT_SLUGS.has(community.slug) && (
        <div id="unlock-report" className="container mx-auto px-6 py-8 scroll-mt-24">
          <div className="max-w-4xl mx-auto">
            <InlineCommunityReport
              slug={community.slug}
              hideListings
              unlockedExtras={(report) => {
                const extras = report.report_extras;
                if (!extras) return null;
                const gated = (value?: string) =>
                  (value || "").split("{{price_summary}}").join(neighborhoodPriceSummary(community.slug));
                return (
                <>
                  <section>
                    <h3 className="text-2xl md:text-3xl font-display font-normal text-architectural mb-6">
                      {community.name} Real Estate Market Insights
                    </h3>
                    <ContentBlock text={gated(extras.marketInsights)} currentSlug={community.slug} />
                  </section>

                  <section>
                    <h3 className="text-2xl md:text-3xl font-display font-normal text-architectural mb-6">
                      Schools and Amenities Near {community.name}
                    </h3>
                    <ContentBlock text={gated(extras.amenitiesAndSchools)} currentSlug={community.slug} />
                  </section>

                  <section>
                    <h3 className="text-2xl md:text-3xl font-display font-normal text-architectural mb-6">
                      Investment Potential in {community.name}
                    </h3>
                    <ContentBlock text={gated(extras.investmentPotential)} currentSlug={community.slug} />
                    <p className="text-muted-foreground leading-relaxed mt-4">
                      Some homes in {community.name} present strong renovation or value-add opportunities, <Link to="/invest" className="text-foreground underline hover:text-gold transition-colors">explore our investor-focused approach</Link>.
                    </p>
                  </section>

                  {extras.echelonPerspective && (
                    <section>
                      <p className="text-minimal text-gold mb-3 tracking-[0.2em]">LOCAL INSIGHT</p>
                      <h3 className="text-2xl md:text-3xl font-display font-normal text-architectural mb-6">
                        Echelon Property Group Perspective on {community.name}
                      </h3>
                      <ContentBlock text={gated(extras.echelonPerspective)} currentSlug={community.slug} />
                    </section>
                  )}
                </>
                );
              }}
            />
          </div>
        </div>
      )}

      {/* Legacy LiveBy Community Guide CTA, only for slugs not yet migrated */}
      {!GATED_REPORT_SLUGS.has(community.slug) &&
        ["rollingwood", "rob-roy", "davenport-ranch"].includes(community.slug) && (
        <div className="container mx-auto px-6 py-8">
          <div className="max-w-4xl mx-auto">
            <CommunityGuideCTA
              communityName={community.name}
              guideUrl={community.slug === "rob-roy"
                ? "https://app.liveby.com/reports/community-guide/fmJR77C7DTgqQJ?utm_source=unknown&utm_medium=copied-link&utm_campaign=report-share"
                : "https://app.liveby.com/reports/community-guide/T2c6QdMDzCN4B1?utm_source=unknown&utm_medium=copied-link&utm_campaign=report-share"
              }
            />
          </div>
        </div>
      )}

      {/* Remaining Content */}
      <article className="pb-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto space-y-16">
            {/* Lifestyle */}
            <section>
              <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                {"\n\n"}Lifestyle in {community.name}
              </h2>
              <ContentBlock text={community.lifestyle} currentSlug={community.slug} />
            </section>

            {/* Community-scoped listing alert. Email-first capture for early
                access to new and off-market inventory in this neighborhood. */}
            <CommunityListingAlert
              communityName={community.name}
              communitySlug={community.slug}
            />
          </div>
        </div>

        {/* Mid-page CTA interrupt (gated slugs only) */}
        {GATED_REPORT_SLUGS.has(community.slug) && (
          <div className="my-16">
            <MidPageCTABand
              slug={community.slug}
              communityName={community.name}
              formTargetId="unlock-report"
            />
          </div>
        )}

        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto space-y-16">
            {/* Sections below are public for non-gated slugs. For gated slugs
                (e.g. westlake-hills) Market Insights, Schools/Amenities,
                Investment Potential, and Echelon Property Group Perspective are rendered
                inside the unlocked InlineCommunityReport above. */}
            {!GATED_REPORT_SLUGS.has(community.slug) && (
              <>
                {/* Market Insights */}
                <section>
                  <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                    {"\n\n"}{community.name} Real Estate Market Insights
                  </h2>
                  <ContentBlock text={community.marketInsights} currentSlug={community.slug} />
                </section>

                {/* Amenities & Schools */}
                <section>
                  <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                    {"\n\n"}Schools and Amenities Near {community.name}
                  </h2>
                  <ContentBlock text={community.amenitiesAndSchools} currentSlug={community.slug} />
                </section>

                {/* Investment */}
                <section>
                  <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                    {"\n\n"}Investment Potential in {community.name}
                  </h2>
                  <ContentBlock text={community.investmentPotential} currentSlug={community.slug} />
                  <p className="text-muted-foreground leading-relaxed mt-4">
                    Some homes in {community.name} present strong renovation or value-add opportunities, <Link to="/invest" className="text-foreground underline hover:text-gold transition-colors">explore our investor-focused approach</Link>.
                  </p>
                </section>

                {/* Echelon Property Group Perspective (optional, editorial authority section) */}
                {community.echelonPerspective && (
                  <section>
                    <p className="text-minimal text-gold mb-3 tracking-[0.2em]">LOCAL INSIGHT</p>
                    <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                      {"\n\n"}Echelon Property Group Perspective on {community.name}
                    </h2>
                    <ContentBlock text={community.echelonPerspective} currentSlug={community.slug} />
                  </section>
                )}
              </>
            )}

            {/* Community Comparison (optional, SEO-optimized) */}
            {community.communityComparison && (
              <section>
                <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                  {"\n\n"}{community.name} vs Other Austin Luxury Communities
                </h2>
                <ContentBlock text={community.communityComparison} currentSlug={community.slug} />
              </section>
            )}

            {/* Internal Links */}
            <section className="border border-border p-8">
              <h2 className="text-2xl font-display font-normal text-architectural mb-6 whitespace-pre-line">
                {"\n\n"}Explore Austin Real Estate
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Link to="/austin-luxury-homes-for-sale" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → AUSTIN LUXURY HOMES FOR SALE
                </Link>
                <Link to="/luxury-real-estate-austin" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → LUXURY REAL ESTATE IN AUSTIN
                </Link>
                <Link to="/buy" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → BUY A HOME IN AUSTIN
                </Link>
                <Link to="/sell" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → SELL YOUR AUSTIN HOME
                </Link>
                <Link to="/off-market-real-estate-austin" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → OFF-MARKET & PRIVATE LISTINGS
                </Link>
                <Link to="/austin-real-estate-investment" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → INVESTMENT ADVISORY
                </Link>
                <Link to="/best-neighborhoods-in-austin-texas" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → BEST NEIGHBORHOODS IN AUSTIN
                </Link>
                <Link to="/communities" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">
                  → ALL AUSTIN COMMUNITIES
                </Link>
              </div>
            </section>

            {/* FAQ */}
            <section>
              <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-8 whitespace-pre-line">
                {"\n\n"}Frequently Asked Questions About {community.name}
              </h2>
              <div className="space-y-6">
                {allFaqs.map((faq, i) => (
                  <div key={i} className="border-b border-border pb-6">
                    <h3 className="text-lg font-medium text-foreground mb-2">{faq.question}</h3>
                    <p className="text-muted-foreground leading-relaxed">{parseInlineLinks(autoLink(faq.answer, community.slug, 2))}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Neighborhood Insights, contextual blog links */}
            {slug && neighborhoodInsights[slug] && neighborhoodInsights[slug].length > 0 && (
              <section>
                <p className="text-minimal text-gold mb-3 tracking-[0.2em] whitespace-pre-line">{"\n\n"}EDITORIAL</p>
                <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-8">
                  Neighborhood Insights
                </h2>
                <div className="space-y-6">
                  {neighborhoodInsights[slug].map((article) => (
                    <Link
                      key={article.href}
                      to={article.href}
                      className="group flex items-start gap-4 py-4 border-b border-border/40 hover:border-gold transition-colors duration-300"
                    >
                      <span className="w-8 h-px bg-gold mt-3 shrink-0 group-hover:w-12 transition-all duration-300" />
                      <div>
                        <h3 className="text-lg font-display font-normal text-foreground group-hover:text-gold transition-colors duration-300 mb-1">
                          {article.title}
                        </h3>
                        <p className="text-muted-foreground text-sm leading-relaxed" style={{ fontFamily: '"Engel Voelkers Text", sans-serif', fontWeight: 300 }}>
                          {article.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Community-specific buyer resources, complements Related Communities below. */}
            <CommunityNextSteps
              communityName={community.name}
              communitySlug={community.slug}
            />

            {/* Related Communities */}
            {related.length > 0 && (
              <section>
                <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-8 whitespace-pre-line">
                  {"\n\n"}Explore Nearby Austin Communities
                </h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  {related.map((rc) => (
                    <Link
                      key={rc.slug}
                      to={`/communities/${rc.slug}`}
                      className="group border-2 border-border p-6 rounded-lg hover:border-gold transition-colors duration-500"
                    >
                      <NeighborhoodMedian area={rc.slug} />
                      <h3 className="text-xl font-display font-normal text-architectural group-hover:text-gold transition-colors mb-2">
                        {rc.name}
                      </h3>
                      <p className="text-minimal text-muted-foreground group-hover:text-gold transition-colors duration-500">VIEW COMMUNITY →</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* CTA */}
            <section className="text-center py-12 bg-secondary -mx-6 px-6">
              <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-4 whitespace-pre-line">
                {"\n\n"}Interested in {community.name}?
              </h2>
              <p className="text-muted-foreground mb-8">
                Contact Echelon Property Group for expert guidance on buying or selling in {community.name}.
              </p>
              <Link
                to="/contact"
                className="inline-block text-minimal bg-primary text-primary-foreground hover:bg-gold hover:text-white px-10 py-4 transition-colors duration-300"
              >
                CONTACT US
              </Link>
            </section>
          </div>
        </div>
      </article>

      <AboutBlock />
      {LAND_CROSSLINK_SLUGS.has(community.slug) && (
        <LandCrossLinks
          variant="ivory"
          eyebrow="REGIONAL ADVISORY"
          heading={`Land, Ranch & Development Near ${community.name}`}
          intro="Acreage estates, Hill Country ranches, and path-of-growth development sites are a meaningful part of this market. We advise on both quietly and openly."
        />
      )}
      <Suspense fallback={<div className="min-h-[100px]" />}><Footer /></Suspense>

    </div>
  );
};

export default CommunityPage;
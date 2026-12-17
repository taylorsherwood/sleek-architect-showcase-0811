import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import AboutBlock from "@/components/AboutBlock";
import OptimizedImage from "@/components/OptimizedImage";
import Navigation from "@/components/Navigation";
import SEOHead from "@/components/SEOHead";
import SchemaMarkup, { realEstateAgentSchema, createFAQSchema, createBreadcrumbSchema } from "@/components/SchemaMarkup";
import ScrollReveal from "@/components/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Link, useSearchParams } from "react-router-dom";
import searchHeroVideo from "@/assets/search-hero-video.mp4.asset.json";
import searchHeroPoster from "@/assets/search-hero-poster.webp.asset.json";
import offMarketBridge from "@/assets/off-market-bridge.avif.asset.json";
import "./Sell.css";

const LOCATION_LABELS: Record<string, string> = {
  "westlake-hills": "West Lake Hills",
  "barton-creek": "Barton Creek",
  "lake-austin": "Lake Austin",
  "tarrytown": "Tarrytown",
  "rollingwood": "Rollingwood",
  "spanish-oaks": "Spanish Oaks",
  "downtown-austin": "Downtown Austin",
};

const PRICE_LABELS: Record<string, string> = {
  "500k-1m": "$500K – $1M",
  "1m-2m": "$1M – $2M",
  "2m-5m": "$2M – $5M",
  "5m-10m": "$5M – $10M",
  "10m+": "$10M+",
};

const searchFaqs = [
  { question: "How do I search for homes in Austin Texas?", answer: "Use our integrated listing search above to browse all available homes in Austin. Filter by price, neighborhood, property type, and features. For off-market opportunities not shown on the MLS, contact Echelon Property Group directly." },
  { question: "What types of properties can I find in Austin?", answer: "Austin offers luxury single-family homes, waterfront estates, downtown condos, Hill Country ranches, new construction, investment properties, and development land. Our search includes properties across all Austin neighborhoods and price points." },
  { question: "Are there off-market homes available in Austin?", answer: "Yes. Many of Austin's finest properties trade privately through agent networks before appearing on public listing sites. Echelon Property Group provides qualified buyers with access to exclusive off-market inventory." },
  { question: "What neighborhoods should I search in Austin?", answer: "Austin's premier neighborhoods include West Lake Hills, Barton Creek, Lake Austin, Tarrytown, Rollingwood, Spanish Oaks, and Dripping Springs. Each offers a unique lifestyle, price range, and investment profile." },
];

const Footer = lazy(() => import("@/components/Footer"));
const RealScoutSearch = lazy(() => import("@/components/RealScoutSearch"));
const SellerTestimonials = lazy(() => import("@/components/SellerTestimonials"));
const ChimeListingsWidget = lazy(() => import("@/components/ChimeListingsWidget"));
const OffMarketListings = lazy(() => import("@/components/OffMarketListings"));

// Slow, eased scroll for hero CTAs (≈1.8s, easeInOutCubic)
const slowScrollTo = (elementId: string, duration = 1800, targetOverride?: number) => {
  const el = document.getElementById(elementId);
  if (!el) return;
  const startY = window.scrollY || window.pageYOffset;
  const targetY = targetOverride ?? el.getBoundingClientRect().top + startY - 80; // offset for nav
  const distance = targetY - startY;
  const startTime = performance.now();
  const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    window.scrollTo(0, startY + distance * ease(progress));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  const bridgeRef = useRef<HTMLElement>(null);
  // Scroll position where the pinned private-inventory reveal has finished.
  const bridgeEndRef = useRef<number | null>(null);

  // Pinned parallax reveal, mirroring the Off-Market Access bridge (desktop, motion allowed).
  useEffect(() => {
    const section = bridgeRef.current;
    if (!section) return;
    const media = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !media.matches) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=80%",
            scrub: 0.6,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            fastScrollEnd: true,
            onRefresh: (self) => { bridgeEndRef.current = self.end; },
          },
        });
        tl.fromTo(".search-bridge-image", { yPercent: -8, scale: 1.08 }, { yPercent: 8, scale: 1, ease: "none", force3D: true }, 0)
          .fromTo(".search-bridge-eyebrow", { opacity: 0, y: 20 }, { opacity: 1, y: 0, ease: "power2.out", duration: 0.4, force3D: true }, 0.15)
          .fromTo(".search-bridge-headline", { opacity: 0, y: 50 }, { opacity: 1, y: 0, ease: "power2.out", duration: 0.6, force3D: true }, 0.25)
          .fromTo(".search-bridge-rule", { width: 0, opacity: 0 }, { width: 150, opacity: 1, ease: "power2.out", duration: 0.5 }, 0.5)
          .fromTo(".search-bridge-body", { opacity: 0, y: 24 }, { opacity: 1, y: 0, ease: "power2.out", duration: 0.5, force3D: true }, 0.7)
          .to({}, { duration: 0.3 });
      }, section);

      // The listings feeds above change height after load; keep the pin position current.
      let lastHeight = document.body.scrollHeight;
      let timer = 0;
      const observer = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          const height = document.body.scrollHeight;
          if (height === lastHeight) return;
          ScrollTrigger.refresh();
          lastHeight = document.body.scrollHeight;
        }, 250);
      });
      observer.observe(document.body);

      cleanup = () => {
        window.clearTimeout(timer);
        observer.disconnect();
        ctx.revert();
        bridgeEndRef.current = null;
      };
    };

    const update = () => {
      cleanup?.();
      cleanup = undefined;
      if (media.matches) void start();
    };
    update();
    media.addEventListener("change", update);
    return () => {
      cancelled = true;
      media.removeEventListener("change", update);
      cleanup?.();
    };
  }, []);
  const [heroVideoPlaying, setHeroVideoPlaying] = useState(false);
  const location = searchParams.get("location") || "";
  const price = searchParams.get("price") || "";
  const beds = searchParams.get("beds") || "";

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 768px)");
    const update = () => {
      setHeroVideoPlaying(false);
      if (motion.matches || !desktop.matches) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } else {
        video.muted = true;
        if (!video.getAttribute("src")) {
          video.src = searchHeroVideo.url;
          video.load();
        }
        void video.play().catch(() => setHeroVideoPlaying(false));
      }
    };
    update();
    motion.addEventListener("change", update);
    desktop.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
    };
  }, []);

  const filterSummary = useMemo(() => {
    const parts: string[] = [];
    if (location && LOCATION_LABELS[location]) parts.push(LOCATION_LABELS[location]);
    if (price && PRICE_LABELS[price]) parts.push(PRICE_LABELS[price]);
    if (beds) parts.push(`${beds}+ Beds`);
    return parts.length > 0 ? parts.join(" · ") : null;
  }, [location, price, beds]);

  return (
    <div className="min-h-screen">
      <SEOHead
        title="Search Austin Homes for Sale | Echelon Property Group"
        description="Search all Austin homes for sale. Browse luxury homes, condos, land, and investment properties across Austin's most desirable neighborhoods."
        indexFollow
      />
      <SchemaMarkup schema={realEstateAgentSchema} />
      <SchemaMarkup schema={createBreadcrumbSchema([
        { name: "Home", url: "https://www.echelonpropertygroup.com/" },
        { name: "Search Homes", url: "https://www.echelonpropertygroup.com/search" },
      ])} />
      <SchemaMarkup schema={createFAQSchema(searchFaqs)} />
      <Navigation editorialHome openingSectionSelector=".ev-hero-search" />

      {/* ── Hero ── */}
      <div className="ev-sell">
        <section className="ev-hero ev-photo ev-hero-search" aria-labelledby="search-title">
          <OptimizedImage
            src={searchHeroPoster.url}
            alt="Aerial view of the downtown Austin skyline overlooking Lady Bird Lake"
            width={1920}
            height={1080}
            priority
            className="ev-photo-media"
            sizes="100vw"
          />
          <video
            ref={heroVideoRef}
            poster={searchHeroPoster.url}
            muted
            playsInline
            loop
            preload="metadata"
            onPlaying={() => setHeroVideoPlaying(true)}
            onPause={() => setHeroVideoPlaying(false)}
            onWaiting={() => setHeroVideoPlaying(false)}
            onError={() => setHeroVideoPlaying(false)}
            aria-hidden="true"
            className={`ev-photo-media hidden md:block ${heroVideoPlaying ? "ev-hero-video-playing" : "ev-hero-video-pending"}`}
            width={1920}
            height={1080}
          />
          <div className="ev-container">
            <p className="ev-label">AUSTIN REAL ESTATE</p>
            <h1 id="search-title">
              Search All{" "}<br className="hidden md:block" />
              Listings
            </h1>
            <p className="ev-body">
              Explore every available home across Austin, from luxury estates to condos, new construction, and investment opportunities.
            </p>
            <div className="ev-actions">
              <Button
                type="button"
                variant="outline"
                className="ev-button"
                onClick={() => slowScrollTo("echelon-listings")}
              >
                See Echelon Listings
              </Button>
              <Button
                type="button"
                variant="outline"
                className="ev-button"
                onClick={() => slowScrollTo("off-market-access", 1800, bridgeEndRef.current ?? undefined)}
              >
                Access Off-Market Listings
              </Button>
            </div>
            {filterSummary && (
              <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 border border-white/30 text-white/90 text-sm font-light">
                <span>Filtering:</span>
                <span className="font-medium text-white">{filterSummary}</span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* RealScout Search Widget */}
      <section className="py-4 md:py-6 bg-background">
        <div className="container mx-auto px-6">
          <ScrollReveal>
            <Suspense
              fallback={
                <div className="min-h-[120px] flex items-center justify-center text-muted-foreground">
                  Loading search…
                </div>
              }
            >
              <RealScoutSearch compact />
            </Suspense>
          </ScrollReveal>
        </div>
      </section>

      {/* Featured properties (mirrors home page) */}
      <div id="echelon-listings" className="scroll-mt-24">
        <Suspense fallback={<div className="min-h-[400px] bg-secondary" />}>
          <ChimeListingsWidget />
        </Suspense>
      </div>

      {/* Off-Market Listings */}
      <Suspense fallback={<div className="min-h-[400px] bg-background" />}>
        <OffMarketListings className="!pt-6 md:!pt-8 lg:!pt-10" />
      </Suspense>

      <div className="h-12 md:h-20 bg-background" aria-hidden="true" />

      {/* ── Off-Market Access CTA (mirrors the Off-Market Access bridge) ── */}
      <section
        id="off-market-access"
        ref={bridgeRef}
        className="relative flex min-h-[640px] items-center overflow-hidden bg-primary px-6 py-24 md:h-screen md:min-h-[640px] md:px-8 md:py-24 scroll-mt-24"
      >
        <div
          className="search-bridge-image absolute inset-x-0 will-change-transform"
          style={{ top: "-10%", height: "120%" }}
          aria-hidden="true"
        >
          <img
            src={offMarketBridge.url}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, hsl(var(--primary)) 0%, rgba(0, 0, 0, 0.5) 30%, rgba(0, 0, 0, 0.45) 70%, hsl(var(--primary)) 100%)",
            }}
          />
        </div>
        <ScrollReveal className="relative z-10 w-full">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <p
              className="search-bridge-eyebrow mb-6 font-bold"
              style={{
                fontFamily: '"Engel Voelkers Text", sans-serif',
                fontSize: "0.6rem",
                letterSpacing: "0.3em",
                textTransform: "uppercase",
                color: "#FFFFFF",
              }}
            >
              PRIVATE INVENTORY
            </p>
            <h2
              className="search-bridge-headline font-display font-light leading-[1.05] max-w-[20ch]"
              style={{ fontSize: "clamp(2.5rem, 5vw, 5rem)", color: "#FFFFFF" }}
            >
              Looking for something you won't find on Zillow?
            </h2>
            <div className="search-bridge-rule mt-10 h-px w-[150px] bg-[#E60000]" aria-hidden="true" />
            <div className="search-bridge-body flex flex-col items-center">
            <p
              className="mx-auto mt-10"
              style={{
                fontFamily: "'Engel Voelkers Text', sans-serif",
                fontWeight: 300,
                fontSize: "16px",
                color: "rgba(255, 255, 255, 0.85)",
                letterSpacing: "0.02em",
                lineHeight: 1.8,
                maxWidth: "640px",
              }}
            >
              More than 95% of the homes we transact never appear on the
              MLS. Request access to our private inventory of off-market
              Austin properties, quietly available to qualified buyers
              through Echelon Property Group.
            </p>
            <Link
              to="/off-market-real-estate-austin"
              className="search-private-cta mt-10 inline-block border border-white/70 px-10 py-4 transition-colors duration-500"
              style={{
                fontFamily: '"Engel Voelkers Text", sans-serif',
                fontSize: "0.6rem",
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                fontWeight: 500,
              }}
            >
              Request Off-Market Access
            </Link>
            <p
              className="mt-8"
              style={{
                fontFamily: "'Engel Voelkers Text', sans-serif",
                fontSize: "12px",
                letterSpacing: "0.05em",
                fontWeight: 300,
                color: "rgba(255, 255, 255, 0.7)",
              }}
            >
              Discreet · Vetted Buyers Only · No Obligation
            </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* ── SEO Content ── */}
      <section className="py-28 bg-secondary">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-display font-normal text-architectural mb-8">
              Search Austin Real Estate Listings
            </h2>
            <div className="space-y-6 text-muted-foreground leading-relaxed">
              <p>
                Austin's real estate market spans an extraordinary range of properties, from contemporary Hill Country estates and Lake Austin waterfront homes to downtown high-rise penthouses and sprawling ranch land. Whether you're searching for a luxury primary residence, an investment property, or land for development, our comprehensive search covers every available listing across greater Austin.
              </p>
              <p>
                Echelon Property Group provides expert guidance for buyers navigating Austin's competitive market. Beyond public listings, we maintain access to off-market properties and private opportunities through our brokerage network. Work with Taylor Sherwood for personalized property recommendations tailored to your goals, timeline, and budget.
              </p>
            </div>

            <h3 className="text-2xl font-display font-normal text-architectural mt-10 mb-6">
              Frequently Asked Questions
            </h3>
            <div className="space-y-6">
              {searchFaqs.map((faq, i) => (
                <div key={i} className="border-b border-border pb-6">
                  <h4 className="text-lg font-medium text-foreground mb-2">{faq.question}</h4>
                  <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>

            <h3 className="text-2xl font-display font-normal text-architectural mt-10 mb-6">
              Explore Austin Real Estate
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Link to="/buy" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ BUYER SERVICES</Link>
              <Link to="/sell" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ SELLER SERVICES</Link>
              <Link to="/off-market-real-estate-austin" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ OFF-MARKET OPPORTUNITIES</Link>
              <Link to="/invest" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ INVESTMENT ADVISORY</Link>
              <Link to="/communities" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ ALL COMMUNITIES</Link>
              <Link to="/listings" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ CURRENT LISTINGS</Link>
              <Link to="/past-transactions" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ PAST TRANSACTIONS</Link>
              <Link to="/austin-luxury-homes-for-sale" className="text-foreground hover:text-gold transition-colors duration-300 text-minimal">→ AUSTIN LUXURY HOMES</Link>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="min-h-[200px] bg-background" />} >
        <SellerTestimonials />
      </Suspense>

      <AboutBlock />

      <Suspense fallback={<div className="min-h-[100px]" />}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default SearchPage;

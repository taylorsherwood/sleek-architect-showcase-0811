import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";
import commercialMusicLane from "@/assets/commercial-music-lane-austin.webp";
import luxuryHomesAsset from "@/assets/luxury-kitchen-marble.jpg.asset.json";
const luxuryHomesKitchen = luxuryHomesAsset.url;
import paseoInvestment from "@/assets/investment-property-austin-condos.webp";
import ranchHeroAsset from "@/assets/hill-country-ranches-hero.jpg.asset.json";
import marketIntelligenceAsset from "@/assets/market-intelligence.avif.asset.json";
const ranchHero = ranchHeroAsset.url;
const marketIntelligence = marketIntelligenceAsset.url;

const expertiseBlocks = [
  {
    eyebrow: "RESIDENTIAL",
    title: "Luxury homes",
    description: "Lakefront estates, hilltop properties, and gated golf communities across Austin's most exclusive enclaves.",
    link: "/austin-luxury-homes-for-sale",
    linkText: "Explore",
    image: luxuryHomesKitchen,
    alt: "Luxury Austin kitchen with marble backsplash, walnut cabinetry, and brass accents",
    objectPosition: "center",
  },
  {
    eyebrow: "INVESTMENT ADVISORY",
    title: "Investment property",
    description: "Income-producing assets and value-add opportunities, underwritten to institutional standards.",
    link: "/invest",
    linkText: "View investments",
    image: paseoInvestment,
    alt: "Austin multifamily investment property at dusk with lit balconies and modern architecture",
  },
  {
    eyebrow: "COMMERCIAL",
    title: "Commercial real estate",
    description: "Multifamily, retail, office, and mixed-use across the metro, tenant representation to acquisitions.",
    link: "/listings/commercial-investment-austin",
    linkText: "Explore commercial",
    image: commercialMusicLane,
    alt: "Music Lane mixed-use development on South Congress with downtown Austin skyline",
  },
  {
    eyebrow: "LAND & ENTITLEMENT",
    title: "Land development",
    description: "Raw acreage, entitled parcels, and development-ready sites across high-growth corridors.",
    link: "/land-development",
    linkText: "View land",
    image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80",
    alt: "Aerial view of rolling Texas Hill Country acreage",
  },
  {
    eyebrow: "LAND & RANCH",
    title: "Hill Country ranches",
    description: "Legacy ranch land, live water acreage, and Hill Country estates with stewardship and discretion.",
    link: "/land-ranch",
    linkText: "View ranches",
    image: ranchHero,
    alt: "Texas Hill Country ranch with rolling pasture, oak trees, and long views",
  },
  {
    eyebrow: "MARKET INTELLIGENCE",
    title: "Market Intelligence",
    description: "Research, growth corridors, development trends, market analysis, and strategic insights shaping real estate decisions across Central Texas.",
    link: "/blog",
    linkText: "Explore Insights",
    image: marketIntelligence,
    alt: "Aerial view of Austin growth corridors with highlighted development parcels and infrastructure overlays at sunset",
  },
];


const ExpertiseSection = () => {
  return (
    <section
      className="bg-background"
      style={{ padding: "clamp(80px, 12vw, 120px) 0" }}
    >
      <div className="container mx-auto px-6">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <ScrollReveal>
            <div className="text-center" style={{ marginBottom: "clamp(56px, 8vw, 80px)" }}>
              <p
                className="text-gold mb-5"
                style={{
                  fontFamily: '"Engel Voelkers Text", sans-serif',
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                }}
              >
                What We Do
              </p>
              <h2
                className="font-display font-normal text-architectural"
                style={{
                  fontFamily: '"Engel Voelkers Head", serif',
                  fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                  fontWeight: 400,
                  lineHeight: 1.15,
                  letterSpacing: "0.02em",
                  marginBottom: "1.75rem",
                }}
              >
                One relationship. multiple opportunities.
              </h2>
              <div
                aria-hidden="true"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "14px",
                  margin: "0 auto",
                }}
              >
                <span style={{ width: "64px", height: "1px", background: "linear-gradient(to right, transparent, #303030)" }} />
                <span
                  style={{
                    width: "6px",
                    height: "6px",
                    background: "#E60000",
                    transform: "rotate(45deg)",
                    display: "inline-block",
                  }}
                />
                <span style={{ width: "64px", height: "1px", background: "linear-gradient(to left, transparent, #303030)" }} />
              </div>
            </div>
          </ScrollReveal>

          {/* Cinematic image-led grid */}
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: "16px" }}>
            {expertiseBlocks.map((block, index) => {
              return (
              <ScrollReveal key={block.title} delay={index * 100}>
                <Link
                  to={block.link}
                  className="expertise-card group relative block overflow-hidden w-full"
                  style={{ aspectRatio: "4 / 4.3" }}
                  aria-label={`${block.title}, ${block.linkText}`}
                >
                  {/* Background image */}
                  <img
                    src={block.image}
                    alt={block.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute w-full object-cover"
                    style={{
                      height: "133.33%",
                      bottom: 0,
                      transition: "transform 800ms cubic-bezier(0.22, 1, 0.36, 1)",
                      objectPosition: (block as { objectPosition?: string }).objectPosition ?? "center",
                    }}
                  />

                  {/* Gradient overlay */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(10,10,12,0.94) 0%, rgba(10,10,12,0.86) 24%, rgba(10,10,12,0.62) 44%, rgba(10,10,12,0.24) 68%, rgba(10,10,12,0.06) 100%)",
                    }}
                  />

                  {/* Hover darkening overlay */}
                  <div
                    aria-hidden="true"
                    className="expertise-card__darken absolute inset-0 opacity-0 transition-opacity duration-700"
                    style={{ background: "rgba(10,10,12,0.14)" }}
                  />

                  {/* Content (bottom-left) */}
                  <div
                    className="absolute inset-0 flex flex-col justify-end"
                    style={{ padding: "clamp(24px, 3.5vw, 40px)" }}
                  >
                    <p
                      style={{
                        fontFamily: '"Engel Voelkers Text", sans-serif',
                        fontSize: "0.7rem",
                        fontWeight: 500,
                        letterSpacing: "0.25em",
                        textTransform: "uppercase",
                        color: "rgba(255,255,255,0.8)",
                        marginBottom: "0.875rem",
                      }}
                    >
                      {block.eyebrow}
                    </p>
                    <h3
                      style={{
                        fontFamily: '"Engel Voelkers Head", serif',
                        fontSize: "clamp(1.4rem, 2.4vw, 2rem)",
                        fontWeight: 400,
                        lineHeight: 1.15,
                        letterSpacing: "0.02em",
                        color: "#FFFFFF",
                        marginBottom: "0.875rem",
                      }}
                    >
                      {block.title}
                    </h3>
                    <p
                      style={{
                        fontFamily: '"Engel Voelkers Text", sans-serif',
                        fontSize: "0.95rem",
                        fontWeight: 300,
                        lineHeight: 1.6,
                        color: "rgba(255, 255, 255, 0.9)",
                        maxWidth: "400px",
                        marginBottom: "1.5rem",
                        textAlign: "left",
                        minHeight: "calc(0.95rem * 1.6 * 3)",
                      }}
                    >
                      {block.description}
                    </p>

                    <span
                      className="expertise-card__cta inline-flex items-center"
                      style={{
                        fontFamily: '"Engel Voelkers Text", sans-serif',
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "#FFFFFF",
                        position: "relative",
                        paddingBottom: "8px",
                        alignSelf: "flex-start",
                      }}
                    >
                      <span style={{ position: "relative" }}>
                        {block.title === "Luxury homes" ? "EXPLORE RESIDENTIAL" : block.linkText} →
                        <span
                          aria-hidden="true"
                          className="expertise-card__underline"
                          style={{
                            position: "absolute",
                            left: 0,
                            bottom: "-6px",
                            height: "1px",
                            width: "0px",
                            background: "#FFFFFF",
                            transition: "width 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                          }}
                        />
                      </span>
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .expertise-card:hover img { transform: scale(1.04); }
        .expertise-card:hover .expertise-card__darken { opacity: 1; }
        .expertise-card:hover .expertise-card__underline { width: 60px; }
        @media (max-width: 767px) {
          .expertise-card { aspect-ratio: 4 / 4.3 !important; }
        }
      `}</style>
    </section>
  );
};

export default ExpertiseSection;

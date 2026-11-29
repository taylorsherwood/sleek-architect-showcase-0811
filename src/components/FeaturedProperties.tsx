import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";
import w33rdAsset from "@/assets/1902-w-33rd.webp.asset.json";
import templeAsset from "@/assets/temple-717-s-11th.webp.asset.json";

const properties: {
  image: string;
  address: string;
  location: string;
  price: string;
  beds: number;
  baths: number;
  sqft: string;
  link: string;
  badge: string;
  subtitle?: string;
  cta?: string;
}[] = [
  {
    image: "/static-assets/listings/4314-gillis.webp",
    address: "4314 Gillis Street",
    location: "Austin, TX 78745",
    price: "$1,850,000",
    beds: 0,
    baths: 0,
    sqft: "",
    link: "https://4314gillis.com",
    badge: "Under Contract",
    subtitle: "4314 Gillis Street, Austin 78745. A 24-unit multifamily community.",
  },
  {
    image: w33rdAsset.url,
    address: "1902 W 33rd Street",
    location: "Austin, TX 78703",
    price: "$1,195,000",
    beds: 0,
    baths: 0,
    sqft: "",
    link: "https://1902w33rd.com",
    badge: "Private Offering · Bryker Woods",
    subtitle: "1902 W 33rd Street, Austin 78703. Two leased units on an 11,694 SF lot.",
  },
  {
    image: templeAsset.url,
    address: "717 S 11th Street",
    location: "Temple, TX",
    price: "$325,000",
    beds: 0,
    baths: 0,
    sqft: "",
    link: "/contact",
    badge: "Private Offering · Temple",
    subtitle: "717 S 11th Street, Temple. A six-unit multifamily property.",
    cta: "Inquire",
  },
];

const FeaturedProperties = () => {
  return (
    <section
      className="bg-secondary"
      style={{ padding: "clamp(80px, 12vw, 120px) 0" }}
    >
      <div className="container mx-auto px-6">
        <div className="max-w-[1200px] mx-auto">
          <ScrollReveal>
            <div className="text-center" style={{ marginBottom: "clamp(56px, 8vw, 80px)" }}>
              <p
                className="text-gold mb-5"
                style={{
                  fontFamily: '"Jost", sans-serif',
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                }}
              >
                Featured Listings
              </p>
              <h2
                className="font-display font-normal text-architectural"
                style={{
                  fontFamily: '"Cinzel", serif',
                  fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
                  fontWeight: 400,
                  lineHeight: 1.15,
                  letterSpacing: "0.02em",
                  marginBottom: "1.75rem",
                }}
              >
                Exceptional Properties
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
                <span style={{ width: "64px", height: "1px", background: "linear-gradient(to right, transparent, #b9a06c)" }} />
                <span
                  style={{
                    width: "6px",
                    height: "6px",
                    background: "#b9a06c",
                    transform: "rotate(45deg)",
                    display: "inline-block",
                  }}
                />
                <span style={{ width: "64px", height: "1px", background: "linear-gradient(to left, transparent, #b9a06c)" }} />
              </div>

            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 max-w-[400px] md:max-w-[820px] mx-auto" style={{ gap: "16px" }}>
            {properties.map((p, index) => {
              const isExternal = p.link.startsWith("http");
              const Wrapper: any = isExternal ? "a" : Link;
              const wrapperProps = isExternal
                ? { href: p.link, target: "_blank", rel: "noopener noreferrer" }
                : { to: p.link };
              return (
                <ScrollReveal key={index} delay={index * 100}>
                  <Wrapper
                    {...wrapperProps}
                    className="expertise-card group relative block w-full overflow-hidden"
                    style={{ aspectRatio: "4 / 5" }}
                    aria-label={`${p.address}, ${p.price}`}
                  >
                    {p.image ? <img
                      src={p.image}
                      alt={p.address}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ transition: "transform 800ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                    /> : (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ background: "#0C0F24" }}>
                        <img src="/static-assets/echelon-logo-gold-square.webp" alt="" loading="lazy" className="w-[40%] max-w-[280px] h-auto object-contain" />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 transition-opacity duration-700"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(10,10,12,0.94) 0%, rgba(10,10,12,0.86) 24%, rgba(10,10,12,0.62) 44%, rgba(10,10,12,0.24) 68%, rgba(10,10,12,0.06) 100%)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="expertise-card__darken absolute inset-0 opacity-0 transition-opacity duration-700"
                      style={{ background: "rgba(10,10,12,0.14)" }}
                    />
                    {(p as any).sold && (
                      <div
                        style={{
                          position: "absolute",
                          top: "28px",
                          left: "-44px",
                          transform: "rotate(-45deg)",
                          background: "#b9a06c",
                          color: "#FFFFFF",
                          fontFamily: '"Jost", sans-serif',
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          letterSpacing: "0.3em",
                          textTransform: "uppercase",
                          padding: "8px 56px",
                          zIndex: 5,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
                        }}
                      >
                        Sold
                      </div>
                    )}
                    <div
                      className="absolute inset-0 flex flex-col justify-end"
                      style={{ padding: "clamp(24px, 3.5vw, 40px)" }}
                    >
                      <p
                        style={{
                          fontFamily: '"Jost", sans-serif',
                          fontSize: "0.72rem",
                          fontWeight: 600,
                          letterSpacing: "0.25em",
                          textTransform: "uppercase",
                          color: "#b9a06c",
                          marginBottom: "0.875rem",
                        }}
                      >
                        {p.badge}
                      </p>
                      <h3
                        style={{
                          fontFamily: '"Cinzel", serif',
                          fontSize: "clamp(1.4rem, 2.4vw, 2rem)",
                          fontWeight: 400,
                          lineHeight: 1.15,
                          letterSpacing: "0.02em",
                          color: "#FAFAF8",
                          textShadow: "0 1px 18px rgba(10,10,12,0.65)",
                          marginBottom: "0.875rem",
                        }}
                      >
                        {p.price}
                      </h3>
                      <p
                        style={{
                          fontFamily: '"Jost", sans-serif',
                          fontSize: "1rem",
                          fontWeight: 400,
                          lineHeight: 1.6,
                          color: "rgba(250, 250, 248, 0.97)",
                          textShadow: "0 1px 14px rgba(10,10,12,0.6)",
                          maxWidth: "400px",
                          marginBottom: "1.5rem",
                          textAlign: "left",
                        }}
                      >
                        {(p as any).subtitle
                          ? (p as any).subtitle
                          : p.sqft === "—"
                          ? `${p.location}, private inquiry`
                          : `${p.address}, ${p.beds} beds · ${p.baths} baths · ${p.sqft} sq ft.`}
                      </p>
                      <span
                        className="expertise-card__cta inline-flex items-center"
                        style={{
                          fontFamily: '"Jost", sans-serif',
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          letterSpacing: "0.2em",
                          textTransform: "uppercase",
                          color: "#b9a06c",
                          position: "relative",
                          paddingBottom: "8px",
                          alignSelf: "flex-start",
                        }}
                      >
                        <span style={{ position: "relative" }}>
                          {p.cta ?? "Explore"} →
                          <span
                            aria-hidden="true"
                            className="expertise-card__underline"
                            style={{
                              position: "absolute",
                              left: 0,
                              bottom: "-6px",
                              height: "1px",
                              width: "24px",
                              background: "#b9a06c",
                              transition: "width 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                            }}
                          />
                        </span>
                      </span>
                    </div>
                  </Wrapper>
                </ScrollReveal>
              );
            })}

            {/* Off-market card, spans full width on second row */}
            <ScrollReveal delay={properties.length * 100}>
              <Link
                to="/off-market-real-estate-austin"
                className="expertise-card group relative block w-full overflow-hidden"
                style={{ aspectRatio: "4 / 5", background: "#0C0F24" }}
                aria-label="Off-Market Opportunities, Exclusive Private Listings"
              >
                <div className="absolute inset-x-0 top-0 flex items-center justify-center" style={{ height: "52%" }}>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 120 120"
                    fill="none"
                    className="h-auto w-[30%] max-w-[128px]"
                  >
                    <circle cx="60" cy="60" r="45" stroke="#b9a06c" strokeWidth="0.6" />
                    <circle cx="60" cy="60" r="40" stroke="#b9a06c" strokeWidth="0.4" />
                    <path
                      d="M50 57V50a10 10 0 0 1 20 0v7"
                      stroke="#b9a06c"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                    <rect
                      x="44"
                      y="57"
                      width="32"
                      height="23"
                      rx="4"
                      stroke="#b9a06c"
                      strokeWidth="1.7"
                    />
                    <circle cx="60" cy="66" r="2.1" fill="#b9a06c" />
                    <path d="M60 68v4.5" stroke="#b9a06c" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-700"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(10,10,12,0.94) 0%, rgba(10,10,12,0.86) 24%, rgba(10,10,12,0.62) 44%, rgba(10,10,12,0.24) 68%, rgba(10,10,12,0.06) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="expertise-card__darken absolute inset-0 opacity-0 transition-opacity duration-700"
                  style={{ background: "rgba(10,10,12,0.14)" }}
                />
                <div
                  className="absolute inset-0 flex flex-col justify-end"
                  style={{ padding: "clamp(24px, 3.5vw, 40px)" }}
                >
                  <p
                    style={{
                      fontFamily: '"Jost", sans-serif',
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      letterSpacing: "0.25em",
                      textTransform: "uppercase",
                      color: "#b9a06c",
                      marginBottom: "0.875rem",
                    }}
                  >
                    Private Access
                  </p>
                  <h3
                    style={{
                      fontFamily: '"Cinzel", serif',
                      fontSize: "clamp(1.4rem, 2.4vw, 2rem)",
                      fontWeight: 400,
                      lineHeight: 1.15,
                      letterSpacing: "0.02em",
                      color: "#FAFAF8",
                      textShadow: "0 1px 18px rgba(10,10,12,0.65)",
                      marginBottom: "0.875rem",
                    }}
                  >
                    Off-market opportunities
                  </h3>
                  <p
                    style={{
                      fontFamily: '"Jost", sans-serif',
                      fontSize: "1rem",
                      fontWeight: 400,
                      lineHeight: 1.6,
                      color: "rgba(250, 250, 248, 0.97)",
                      textShadow: "0 1px 14px rgba(10,10,12,0.6)",
                      maxWidth: "400px",
                      marginBottom: "1.5rem",
                      textAlign: "left",
                    }}
                  >
                    Exclusive private listings shared only with qualified buyers in our network.
                  </p>
                  <span
                    className="expertise-card__cta inline-flex items-center"
                    style={{
                      fontFamily: '"Jost", sans-serif',
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      color: "#b9a06c",
                      position: "relative",
                      paddingBottom: "8px",
                      alignSelf: "flex-start",
                    }}
                  >
                    <span style={{ position: "relative" }}>
                      Request access →
                      <span
                        aria-hidden="true"
                        className="expertise-card__underline"
                        style={{
                          position: "absolute",
                          left: 0,
                          bottom: "-6px",
                          height: "1px",
                          width: "24px",
                          background: "#b9a06c",
                          transition: "width 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      />
                    </span>
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          </div>

          <ScrollReveal delay={400}>
            <div className="text-center mt-16">
              <Link to="/austin-luxury-homes-for-sale" className="cta-luxury">
                EXPLORE ALL LISTINGS
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProperties;

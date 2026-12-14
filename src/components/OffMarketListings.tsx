import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import ScrollReveal from "@/components/ScrollReveal";
import { formatPhoneNumber, submitLeadToZapier } from "@/lib/formUtils";
import { supabase } from "@/integrations/supabase/client";
import w33rdAsset from "@/assets/1902-w-33rd.webp.asset.json";
import georgetownAsset from "@/assets/georgetown-104-rocky-river-road.webp.asset.json";
import templeAsset from "@/assets/temple-717-s-11th.webp.asset.json";

type OffMarketProperty = {
  image?: string;
  badge: string;
  name: string;
  subtitle: string;
  link: string;
};

// Owner-approved private offerings shown on the Search page. Imagery reuses the
// same assets as the homepage deck so both surfaces stay in sync.
const PRIVATE_PROPERTIES: OffMarketProperty[] = [
  {
    image: w33rdAsset.url,
    badge: "Private Offering · Bryker Woods",
    name: "1902 W 33rd Street",
    subtitle: "1902 W 33rd Street, Austin 78703. Two leased units on an 11,694 SF lot. $1,195,000.",
    link: "https://1902w33rd.com",
  },
  {
    image: georgetownAsset.url,
    badge: "Private Offering · Georgetown",
    name: "104 Rocky River Road",
    subtitle: "104 Rocky River Road, Georgetown, TX. $849,000.",
    link: "/contact",
  },
  {
    image: templeAsset.url,
    badge: "Private Offering · Temple",
    name: "717 S 11th Street",
    subtitle: "Recently renovated six-unit multifamily property in Temple, TX. Contact for pricing and additional details.",
    link: "/contact",
  },
];


const PadlockIcon = () => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#303030"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="4" y="10.5" width="16" height="11" rx="1.5" />
    <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
  </svg>
);

const OffMarketListings = ({ className }: { className?: string }) => {
  const [unlocked, setUnlocked] = useState(true);
  const [properties, setProperties] = useState<OffMarketProperty[]>(PRIVATE_PROPERTIES);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    // Forward the lead AND fetch the gated listings in parallel. The edge
    // function re-validates the lead fields server-side before returning
    // any sensitive data — the bundle ships only teaser placeholders.
    const [leadResult, listingsResult] = await Promise.all([
      submitLeadToZapier({
        name,
        email,
        phone,
        message: "Requested access to off-market Echelon listings",
        source: "Off-Market Listings Gate (/search)",
        extra: { consent: consent ? "Yes" : "No" },
      }),
      supabase.functions.invoke<{ ok: boolean }>(
        "offmarket-listings",
        { body: { name, email, phone, consent } },
      ),
    ]);

    setSubmitting(false);

    if (!leadResult.ok) {
      setError(leadResult.error || "Something went wrong. Please try again.");
      return;
    }

    if (listingsResult.error || !listingsResult.data?.ok) {
      setError("Something went wrong. Please try again.");
      return;
    }

    // Listing details are delivered privately to the submitted inbox.
    setSent(true);
  };


  return (
    <section
      className={`bg-background ${className || ""}`}
      style={{ padding: "clamp(80px, 12vw, 120px) 0" }}
    >
      <div className="container mx-auto px-6">
        <div className="max-w-[1200px] mx-auto">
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
                Private Inventory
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
                Off-Market Echelon Listings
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

          <div className="mx-auto grid w-full max-w-[840px] grid-cols-1 md:grid-cols-2" style={{ gap: "16px" }}>
            {properties.map((p, index) => {
              const cardInner = (
                <>
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={unlocked ? p.name : ""}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{
                        transition: "transform 800ms cubic-bezier(0.22, 1, 0.36, 1), filter 600ms ease",
                        filter: unlocked ? "none" : "blur(22px)",
                        transform: unlocked ? undefined : "scale(1.08)",
                      }}
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(135deg, #303030 0%, #262626 50%, #303030 100%)",
                      }}
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(38,38,38,0.94) 0%, rgba(38,38,38,0.86) 24%, rgba(38,38,38,0.62) 44%, rgba(38,38,38,0.24) 68%, rgba(38,38,38,0.06) 100%)",
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="expertise-card__darken absolute inset-0 opacity-0 transition-opacity duration-700"
                    style={{ background: "rgba(38,38,38,0.14)" }}
                  />
                  {!unlocked && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <div
                        className="flex items-center justify-center rounded-full"
                        style={{
                          width: "72px",
                          height: "72px",
                          background: "rgba(38,38,38,0.45)",
                          border: "1px solid rgba(48, 48, 48, 0.5)",
                          backdropFilter: "blur(4px)",
                        }}
                      >
                        <svg
                          width="32"
                          height="32"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#303030"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect x="4" y="10.5" width="16" height="11" rx="1.5" />
                          <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
                        </svg>
                      </div>
                    </div>
                  )}

                  <div
                    className="absolute inset-0 flex flex-col justify-end"
                    style={{ padding: "clamp(20px, 2.45vw, 28px)" }}
                  >
                    <p
                      style={{
                        fontFamily: '"Engel Voelkers Text", sans-serif',
                        fontSize: "0.7rem",
                        fontWeight: 500,
                        letterSpacing: "0.25em",
                        textTransform: "uppercase",
                        color: "#303030",
                        marginBottom: "0.875rem",
                      }}
                    >
                      {p.badge}
                    </p>
                    <h3
                      style={{
                        fontFamily: '"Engel Voelkers Head", serif',
                        fontSize: "clamp(1.4rem, 2.4vw, 2rem)",
                        fontWeight: 400,
                        lineHeight: 1.15,
                        letterSpacing: "0.02em",
                        color: "#F4F4F4",
                        marginBottom: "0.875rem",
                      }}
                    >
                      {p.name}
                    </h3>
                    <p
                      style={{
                        fontFamily: '"Engel Voelkers Text", sans-serif',
                        fontSize: "0.95rem",
                        fontWeight: 300,
                        lineHeight: 1.6,
                        color: "rgba(250, 250, 248, 0.9)",
                        maxWidth: "400px",
                        marginBottom: "1.5rem",
                        textAlign: "left",
                      }}
                    >
                      {p.subtitle}
                    </p>
                    <span
                      className="expertise-card__cta inline-flex items-center"
                      style={{
                        fontFamily: '"Engel Voelkers Text", sans-serif',
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        color: "#303030",
                        position: "relative",
                        paddingBottom: "8px",
                        alignSelf: "flex-start",
                        gap: "8px",
                      }}
                    >
                      
                      <span style={{ position: "relative" }}>
                        {unlocked ? "Inquire →" : "Request access →"}
                        <span
                          aria-hidden="true"
                          className="expertise-card__underline"
                          style={{
                            position: "absolute",
                            left: 0,
                            bottom: "-6px",
                            height: "1px",
                            width: "24px",
                            background: "#303030",
                            transition: "width 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                          }}
                        />
                      </span>
                    </span>
                  </div>

                </>
              );

              const cardClasses = "expertise-card group relative block w-full overflow-hidden";
              const cardStyle = { aspectRatio: "4 / 5", background: "#303030" } as const;
              const cardLabel = `${p.name}, ${p.subtitle}`;
              const isExternal = /^https?:/i.test(p.link);

              return (
                <ScrollReveal key={index} delay={index * 100}>
                  {unlocked ? (
                    isExternal ? (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cardClasses}
                        style={cardStyle}
                        aria-label={cardLabel}
                      >
                        {cardInner}
                      </a>
                    ) : (
                      <Link
                        to={p.link}
                        className={cardClasses}
                        style={cardStyle}
                        aria-label={cardLabel}
                      >
                        {cardInner}
                      </Link>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setOpen(true)}
                      className="expertise-card group relative block w-full overflow-hidden text-left"
                      style={{ aspectRatio: "4 / 5", background: "#303030", cursor: "pointer" }}
                      aria-label="Request access to view this off-market listing"
                    >
                      {cardInner}
                    </button>
                  )}
                </ScrollReveal>
              );
            })}

            {/* Logo card — request access */}
            <ScrollReveal delay={properties.length * 100}>
              <Link
                to="/off-market-real-estate-austin"
                className="expertise-card group relative block w-full overflow-hidden"
                style={{ aspectRatio: "4 / 5", background: "#303030" }}
                aria-label="Request access to more off-market opportunities"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src="/static-assets/echelon-logo-gold-square.webp"
                    alt="Echelon Property Group"
                    loading="lazy"
                    decoding="async"
                    className="w-[40%] max-w-[280px] h-auto object-contain"
                    style={{ transition: "transform 800ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                  />
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 transition-opacity duration-700"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(38,38,38,0.94) 0%, rgba(38,38,38,0.86) 24%, rgba(38,38,38,0.62) 44%, rgba(38,38,38,0.24) 68%, rgba(38,38,38,0.06) 100%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="expertise-card__darken absolute inset-0 opacity-0 transition-opacity duration-700"
                  style={{ background: "rgba(38,38,38,0.14)" }}
                />
                <div
                  className="absolute inset-0 flex flex-col justify-end"
                  style={{ padding: "clamp(20px, 2.45vw, 28px)" }}
                >
                  <p
                    style={{
                      fontFamily: '"Engel Voelkers Text", sans-serif',
                      fontSize: "0.7rem",
                      fontWeight: 500,
                      letterSpacing: "0.25em",
                      textTransform: "uppercase",
                      color: "#303030",
                      marginBottom: "0.875rem",
                    }}
                  >
                    Private Access
                  </p>
                  <h3
                    style={{
                      fontFamily: '"Engel Voelkers Head", serif',
                      fontSize: "clamp(1.4rem, 2.4vw, 2rem)",
                      fontWeight: 400,
                      lineHeight: 1.15,
                      letterSpacing: "0.02em",
                      color: "#F4F4F4",
                      marginBottom: "0.875rem",
                    }}
                  >
                    More off-market opportunities
                  </h3>
                  <p
                    style={{
                      fontFamily: '"Engel Voelkers Text", sans-serif',
                      fontSize: "0.95rem",
                      fontWeight: 300,
                      lineHeight: 1.6,
                      color: "rgba(250, 250, 248, 0.9)",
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
                      fontFamily: '"Engel Voelkers Text", sans-serif',
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      letterSpacing: "0.2em",
                      textTransform: "uppercase",
                      color: "#303030",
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
                          background: "#303030",
                          transition: "width 600ms cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      />
                    </span>
                  </span>
                </div>
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {open && typeof document !== "undefined" && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request access to off-market listings"
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{
            background: "rgba(8, 10, 20, 0.55)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            padding: "16px",
            overflowY: "auto",
          }}
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#F4F4F4",
              maxWidth: "440px",
              width: "100%",
              padding: "clamp(28px, 5vw, 44px)",
              position: "relative",
              borderRadius: "2px",
              boxShadow: "0 30px 80px -20px rgba(0,0,0,0.55), 0 10px 30px -10px rgba(0,0,0,0.35)",
              maxHeight: "calc(100vh - 32px)",
              overflowY: "auto",
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: "12px",
                right: "14px",
                background: "transparent",
                border: "none",
                fontSize: "1.5rem",
                lineHeight: 1,
                color: "#303030",
                cursor: "pointer",
              }}
            >
              ×
            </button>
            <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "56px",
                  height: "56px",
                  borderRadius: "999px",
                  border: "1px solid #303030",
                  marginBottom: "1rem",
                }}
              >
                <PadlockIcon />
              </span>
              <p
                style={{
                  fontFamily: '"Engel Voelkers Text", sans-serif',
                  fontSize: "0.7rem",
                  fontWeight: 500,
                  letterSpacing: "0.3em",
                  textTransform: "uppercase",
                  color: "#303030",
                  marginBottom: "0.75rem",
                }}
              >
                Private Access
              </p>
              <h3
                style={{
                  fontFamily: '"Engel Voelkers Head", serif',
                  fontSize: "clamp(1.25rem, 2.6vw, 1.5rem)",
                  color: "#303030",
                  letterSpacing: "0.02em",
                  lineHeight: 1.3,
                  marginBottom: "0.5rem",
                }}
              >
                Unlock Off-Market Echelon Listings
              </h3>
              <p
                style={{
                  fontFamily: '"Engel Voelkers Text", sans-serif',
                  fontSize: "0.875rem",
                  color: "rgba(0, 0, 0,0.7)",
                  lineHeight: 1.6,
                }}
              >
                Share a few details and we'll reveal current off-market opportunities.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col" style={{ gap: "12px" }}>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                style={inputStyle}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                style={inputStyle}
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                placeholder="Phone"
                style={inputStyle}
              />
              {sent && (
                <p role="status" style={{ marginTop: "16px", fontSize: "0.9rem", color: "#303030" }}>
                  Thank you. The private listing details are on their way to {email}.
                </p>
              )}
              {error && (
                <p style={{ color: "#404040", fontSize: "0.8rem", fontFamily: '"Engel Voelkers Text", sans-serif' }}>
                  {error}
                </p>
              )}
              <label
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  cursor: "pointer",
                  marginTop: "4px",
                }}
              >
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  style={{ marginTop: "3px", accentColor: "#303030", flexShrink: 0 }}
                />
                <span
                  style={{
                    fontFamily: '"Engel Voelkers Text", sans-serif',
                    fontSize: "0.8rem",
                    lineHeight: 1.5,
                    color: "rgba(0, 0, 0,0.7)",
                  }}
                >
                  I agree to receive emails and text messages about off-market properties and market updates.
                </span>
              </label>
              <p
                style={{
                  fontFamily: '"Engel Voelkers Text", sans-serif',
                  fontSize: "0.7rem",
                  lineHeight: 1.5,
                  color: "rgba(0, 0, 0,0.5)",
                }}
              >
                We respect your privacy. No spam — ever. Message and data rates may apply. Reply STOP to opt out at any time.
              </p>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  marginTop: "8px",
                  background: "#303030",
                  color: "#F4F4F4",
                  padding: "14px 24px",
                  fontFamily: '"Engel Voelkers Text", sans-serif',
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  letterSpacing: "0.25em",
                  textTransform: "uppercase",
                  border: "none",
                  cursor: submitting ? "wait" : "pointer",
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting ? "Submitting…" : "Unlock Listings"}
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}

    </section>
  );
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid rgba(0, 0, 0,0.2)",
  background: "#fff",
  fontFamily: '"Engel Voelkers Text", sans-serif',
  fontSize: "0.9rem",
  color: "#303030",
  outline: "none",
};

export default OffMarketListings;

import { lazy, Suspense, useState } from "react";
import SEOHead from "@/components/SEOHead";
import taylorHeadshot from "@/assets/taylor-headshot.webp";
import teamLogo from "@/assets/teamlogo-EchelonPropertyGroup.png.asset.json";
import villaLogo from "@/assets/engel-volkers-villa-logo.webp.asset.json";
import { Instagram, Mail, Phone, Home, Search, Trees } from "lucide-react";
import NewsletterSignup from "@/components/NewsletterSignup";

const BookingModal = lazy(() => import("@/components/BookingModal"));

const links = [
  { label: "Complimentary Property Valuation", href: "https://www.echelonpropertygroup.com/sell" },
  { label: "Blogs and Press Releases", href: "https://www.echelonpropertygroup.com/blog" },
  { label: "Work With Taylor", href: "/about" },
];

const socials = [
  { icon: Instagram, href: "https://www.instagram.com/TheInvestorBroker", label: "Instagram" },
  { icon: Mail, href: "mailto:info@echelonpropertygroup.com", label: "Email" },
  { icon: Phone, href: "tel:+15126613843", label: "Phone" },
];

const ctaCards = [
  { title: "EXPLORE ECHELON LISTINGS", href: "https://www.echelonpropertygroup.com/listings", icon: Home },
  { title: "SEARCH ALL AUSTIN OPPORTUNITIES", href: "https://taylorsherwood.realscout.com/", icon: Search },
  { title: "Land & Investment Property", href: "/land", icon: Trees },
];

const Connect = () => {
  const [bookingOpen, setBookingOpen] = useState(false);

  return (
    <>
      <SEOHead
        title="Connect With Taylor Sherwood | Echelon Property Group"
        description="Connect with Austin luxury real estate advisor Taylor Sherwood. Browse listings, search homes, or schedule a private consultation with Echelon Property Group."
        noindex
      />

      <div className="min-h-screen flex flex-col items-center bg-secondary">
        <div className="w-full max-w-[440px] mx-auto flex flex-col">
          <div
            id="connect-hero"
            className="relative overflow-hidden"
            style={{
              borderRadius: "0 0 24px 24px",
              boxShadow: "0 24px 64px hsl(0 0% 0% / 0.12), 0 8px 24px hsl(0 0% 0% / 0.08)",
            }}
          >
            <div className="relative w-full" style={{ aspectRatio: "3 / 4.2" }}>
              <img
                src={taylorHeadshot}
                alt="Taylor Sherwood – Austin Luxury Real Estate Advisor"
                className="absolute inset-0 w-full h-full object-cover"
                style={{ objectPosition: "50% 12%" }}
                loading="eager"
                decoding="async"
              />

              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, hsl(0 0% 95.7% / 0.05) 0%, transparent 15%, transparent 25%, hsl(0 0% 95.7% / 0.08) 40%, hsl(0 0% 95.7% / 0.35) 55%, hsl(0 0% 95.7% / 0.8) 72%, hsl(0 0% 95.7% / 0.97) 85%, hsl(0 0% 95.7%) 100%)",
                }}
              />

              <div className="absolute bottom-0 left-0 right-0 p-5 pb-6 flex flex-col items-center text-center">
                <h1
                  className="font-display font-medium leading-none"
                  style={{
                    fontSize: "2.1rem",
                    letterSpacing: "-0.02em",
                    color: "hsl(0 0% 18.8%)",
                  }}
                >
                  Taylor Sherwood
                </h1>

                <a
                  href="https://www.echelonpropertygroup.com"
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-4"
                >
                  <img
                    src={teamLogo.url}
                    alt="Engel & Völkers Echelon Property Group"
                    width={2421}
                    height={430}
                    className="w-[220px] h-auto"
                  />
                </a>

                <div
                  className="mt-4 mb-3"
                  style={{
                    width: "40px",
                    height: "1px",
                    background: "#303030",
                  }}
                />

                <p
                  className="font-sans"
                  style={{
                    fontSize: "16px",
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    fontVariant: "all-small-caps",
                    fontWeight: 600,
                    lineHeight: 1.4,
                    color: "#303030",
                  }}
                >
                  Austin Luxury Real Estate
                </p>
                <p
                  className="font-sans"
                  style={{
                    fontSize: "11px",
                    letterSpacing: "0.2em",
                    textTransform: "uppercase",
                    fontWeight: 400,
                    lineHeight: 1.3,
                    marginTop: "1px",
                    color: "#404040",
                  }}
                >
                  Land&nbsp;·&nbsp;Investment Specialists
                </p>

                <div className="flex items-center gap-2.5 mt-5">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      aria-label={social.label}
                      className="flex items-center justify-center w-11 h-11 rounded-full"
                      style={{
                        background: "hsl(0 0% 18.8% / 0.05)",
                        border: "1px solid hsl(0 0% 18.8% / 0.08)",
                        color: "#404040",
                      }}
                    >
                      <social.icon className="w-[18px] h-[18px]" strokeWidth={1.5} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="px-8 mb-3 mt-6">
            <div className="flex flex-col gap-2.5">
              {ctaCards.map((card) => (
                <a
                  key={card.href}
                  href={card.href}
                  className="flex items-center gap-3.5 w-full h-[52px] px-6 rounded-full"
                  style={{
                    background: "hsl(0 0% 100% / 0.55)",
                    border: "1.5px solid hsl(var(--gold) / 0.5)",
                    boxShadow: "0 2px 8px hsl(0 0% 0% / 0.03)",
                  }}
                >
                  <card.icon
                    className="w-4 h-4 flex-shrink-0"
                    strokeWidth={1.5}
                    style={{ color: "hsl(var(--gold-deep))" }}
                  />
                  <span
                    className="font-sans font-medium uppercase"
                    style={{
                      fontSize: "11px",
                      letterSpacing: "0.12em",
                      color: "#404040",
                    }}
                  >
                    {card.title}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 my-6 px-12">
            <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, transparent, #303030)" }} />
            <div className="w-1.5 h-1.5 rotate-45" style={{ background: "#303030" }} />
            <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, #303030, transparent)" }} />
          </div>

          <nav className="flex flex-col gap-2.5 px-8 mt-2" aria-label="Quick links">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex items-center justify-center w-full h-[52px] rounded-full"
                style={{
                  background: "hsl(0 0% 100% / 0.55)",
                  border: "1.5px solid hsl(var(--gold) / 0.5)",
                  boxShadow: "0 2px 8px hsl(0 0% 0% / 0.03)",
                }}
              >
                <span
                  className="font-sans font-medium uppercase text-center"
                  style={{
                    fontSize: "11px",
                    letterSpacing: "0.12em",
                    color: "#404040",
                  }}
                >
                  {link.label}
                </span>
              </a>
            ))}
          </nav>

          <div className="block md:hidden px-6 py-8">
            <NewsletterSignup
              title="The Echelon Insider"
              description="Receive curated Austin market intelligence, private opportunities, luxury listings, development trends, and notable local insights."
              className="rounded-2xl py-8 px-4"
              compact
            />
          </div>

          <div className="px-8 mt-4 mb-2">
            <button
              onClick={() => setBookingOpen(true)}
              className="flex items-center justify-center w-full h-14 rounded-full cursor-pointer"
              style={{
                background: "hsl(0 0% 18.8%)",
                border: "1px solid hsl(0 0% 18.8%)",
                boxShadow: "0 4px 20px hsl(0 0% 0% / 0.1)",
              }}
            >
              <span
                className="font-sans uppercase"
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.18em",
                  color: "white",
                  fontWeight: 800,
                }}
              >
                Schedule a Consultation
              </span>
            </button>
          </div>

          {bookingOpen ? (
            <Suspense fallback={null}>
              <BookingModal open={bookingOpen} onOpenChange={setBookingOpen} />
            </Suspense>
          ) : null}

          <div className="px-8 mt-2 mb-2">
            <a
              href="https://www.dropbox.com/scl/fi/ism1gkeqt0bol9srh3b0a/IABS-1-2.pdf?rlkey=l05zn9bqqmg8e1ru4qjzsnd1o&dl=0"
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="flex items-center justify-center w-full h-[52px] rounded-full"
              style={{
                background: "transparent",
                border: "1px solid hsl(0 0% 18.8% / 0.06)",
              }}
            >
              <span
                className="font-sans font-medium uppercase text-center"
                style={{
                  fontSize: "11px",
                  letterSpacing: "0.12em",
                  color: "#404040",
                }}
              >
                INFORMATION ABOUT BROKERAGE SERVICES (IABS)
              </span>
            </a>
          </div>

          <div className="flex flex-col items-center gap-2 mt-8 mb-4 px-4">
            <img
              src={villaLogo.url}
              alt="Engel & Völkers villa"
              className="w-[90px] h-auto object-contain mb-2"
            />
            <div
              className="w-10 h-px"
              style={{
                background: "#303030",
              }}
            />
            <p
              className="font-sans text-center"
              style={{
                fontSize: "8px",
                letterSpacing: "0.25em",
                textTransform: "uppercase",
                color: "#404040",
                whiteSpace: "pre-line",
                textAlign: "center",
              }}
            >
              ENGEL & VÖLKERS AUSTIN 3700 BEE CAVES ROAD STE 102{"\n"}AUSTIN, TX 78746
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Connect;

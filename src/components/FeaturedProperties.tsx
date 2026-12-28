import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import w33rdAsset from "@/assets/1902-w-33rd.webp.asset.json";
import templeAsset from "@/assets/temple-717-s-11th-street.webp.asset.json";
import georgetownAsset from "@/assets/georgetown-104-rocky-river-road.webp.asset.json";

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
    subtitle: "4314 Gillis Street, Austin 78745. 24-unit multifamily.",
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
    link: "https://717s11th.com",
    badge: "Private Offering · Temple",
    subtitle: "717 S 11th Street, Temple. A six-unit multifamily property.",
    cta: "Inquire",
  },
  {
    image: georgetownAsset.url,
    address: "104 Rocky River Road",
    location: "Georgetown, TX",
    price: "$849,000",
    beds: 0,
    baths: 0,
    sqft: "",
    link: "/contact",
    badge: "Private Offering · Georgetown",
    subtitle: "104 Rocky River Road, Georgetown, TX.",
    cta: "Inquire",
  },
];

const listings = [...properties, {
  image: "", address: "Off-market opportunities", location: "Austin, TX",
  price: "", beds: 0, baths: 0, sqft: "",
  link: "/off-market-real-estate-austin", badge: "Private Access",
  subtitle: "Exclusive private listings shared only with qualified buyers in our network.",
  cta: "Request access",
}];

const FeaturedProperties = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const focusing = useRef(false);
  const resumeAt = useRef(0);
  const touchStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const holdRotation = () => { resumeAt.current = Date.now() + 6500; };
  const go = (direction: number) => {
    holdRotation();
    setActive((current) => (current + direction + listings.length) % listings.length);
  };

  useEffect(() => {
    const element = deck.current;
    if (!element || paused) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = (entry?.intersectionRatio ?? 0) >= 0.15;
    }, { threshold: 0.15 });
    observer.observe(element);
    const timer = window.setInterval(() => {
      if (!visible || document.hidden || motion.matches || focusing.current || Date.now() < resumeAt.current) return;
      setActive((current) => (current + 1) % listings.length);
    }, 5000);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [paused]);

  return (
    <section id="featured-properties" className="home-white-band py-12 md:py-20 scroll-mt-32 md:scroll-mt-28" aria-labelledby="featured-listings-heading">
      <div className="container mx-auto px-6 mb-10 md:mb-14">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs text-gold uppercase mb-4">FEATURED ECHELON LISTINGS</p>
            <h2 id="featured-listings-heading" className="font-display font-normal text-3xl md:text-4xl mb-5">Exceptional Properties</h2>
          </div>
          <Button asChild variant="link" className="p-0 h-auto self-start md:self-auto text-xs text-foreground hover:text-gold">
            <Link to="/austin-luxury-homes-for-sale">Explore All Listings →</Link>
          </Button>
        </div>
      </div>
      <div
        className="container mx-auto px-6 lg:flex lg:items-center lg:gap-12"
        onFocusCapture={(event) => {
          focusing.current = event.target.matches(":focus-visible") && Boolean(event.target.closest(".home-deck-card"));
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            focusing.current = false;
            holdRotation();
          }
        }}
        onPointerDown={holdRotation}
      >
        <div
          ref={deck}
          className="home-deck relative lg:flex-1 lg:order-2 h-[460px] sm:h-[520px] lg:h-[600px] touch-pan-y"
          aria-label="Featured property listings"
          onTouchStart={(event) => { holdRotation(); touchStart.current = event.touches[0]?.clientX ?? null; swiped.current = false; }}
          onTouchEnd={(event) => {
            const end = event.changedTouches[0]?.clientX;
            if (touchStart.current !== null && end !== undefined && Math.abs(end - touchStart.current) > 50) {
              swiped.current = true;
              go(end < touchStart.current ? 1 : -1);
            }
            touchStart.current = null;
          }}
        >
          {listings.map((listing, index) => {
            const position = (index - active + listings.length) % listings.length;
            const onClick = (event: MouseEvent) => {
              if (swiped.current) { event.preventDefault(); swiped.current = false; return; }
              if (position !== 0) { event.preventDefault(); setActive(index); }
            };
            const content = <>
              {listing.image && <img src={listing.image} alt={listing.address} loading="lazy" decoding="async" style={listing.image === georgetownAsset.url ? { objectPosition: "35% center" } : undefined} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1400ms] ease-out motion-safe:group-hover:scale-[1.04]" />}
              <div className="home-community-shade absolute inset-0 pointer-events-none" />
              {!listing.image && <div className="absolute inset-x-0 top-0 h-[52%] flex items-center justify-center text-gold">
                <svg aria-hidden="true" viewBox="0 0 120 120" fill="none" className="h-auto w-[30%] max-w-[128px]">
                  <circle cx="60" cy="60" r="45" stroke="currentColor" strokeWidth="0.6" />
                  <circle cx="60" cy="60" r="40" stroke="currentColor" strokeWidth="0.4" />
                  <path d="M50 57V50a10 10 0 0 1 20 0v7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  <rect x="44" y="57" width="32" height="23" rx="4" stroke="currentColor" strokeWidth="1.7" />
                  <circle cx="60" cy="66" r="2.1" fill="currentColor" />
                  <path d="M60 68v4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </div>}
              <span className="absolute top-6 left-6 md:top-8 md:left-8 font-display text-sm text-primary-foreground/80">{String(index + 1).padStart(2, "0")}</span>
              <div className="home-deck-copy absolute inset-x-0 bottom-0 p-6 md:p-10 text-primary-foreground">
                <p className="text-xs uppercase font-medium mb-3">{listing.badge}</p>
                {listing.price && <p className="font-display text-xl md:text-2xl mb-4">{listing.price}</p>}
                <span className="block w-10 h-px bg-gold mb-4" aria-hidden="true" />
                <h3 className={`font-display font-normal leading-tight mb-3 ${listing.image ? "text-3xl md:text-4xl" : "text-2xl md:text-4xl"}`}>{listing.address}</h3>
                <p className="text-sm md:text-base text-primary-foreground mb-5 max-w-sm leading-relaxed">{listing.subtitle}</p>
                <span className="text-[11px] uppercase inline-block border-b border-gold pb-1">{listing.cta ?? "Explore"} →</span>
              </div>
            </>;
            const cardProps = {
              onClick,
              onFocus: () => setActive(index),
              "data-pos": position,
              "aria-label": `${listing.address}${listing.price ? `, ${listing.price}` : ", Exclusive Private Listings"}`,
              className: "home-deck-card group absolute top-0 left-[11%] sm:left-[19%] lg:left-[calc(24%-3.5rem)] h-full w-[78%] sm:w-[62%] lg:w-[52%] overflow-hidden bg-primary",
            };
            return listing.link.startsWith("http")
              ? <a key={listing.address} {...cardProps} href={listing.link} target="_blank" rel="noopener noreferrer">{content}</a>
              : <Link key={listing.address} {...cardProps} to={listing.link}>{content}</Link>;
          })}
        </div>
        <div className="mt-8 lg:mt-0 lg:order-1 flex lg:flex-col items-center justify-center gap-6 lg:shrink-0 lg:w-16">
          <Button type="button" variant="ghost" size="icon" onClick={() => go(1)} aria-label="Next listing" title="Next listing" className="home-deck-arrow rounded-none"><ArrowRight className="w-4 h-4" /></Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => go(-1)} aria-label="Previous listing" title="Previous listing" className="home-deck-arrow rounded-none"><ArrowLeft className="w-4 h-4" /></Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => { resumeAt.current = 0; setPaused((value) => !value); }} aria-label={paused ? "Resume listing rotation" : "Pause listing rotation"} title={paused ? "Resume listing rotation" : "Pause listing rotation"} className="home-deck-arrow rounded-none motion-reduce:hidden">{paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}</Button>
          <span aria-live={paused ? "polite" : "off"} aria-atomic="true" className="font-display text-sm text-muted-foreground">{String(active + 1).padStart(2, "0")} / {String(listings.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProperties;

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { testimonials } from "@/components/Testimonials";

const SellerTestimonials = () => {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const touchStart = useRef<number | null>(null);
  const move = (direction: number) => {
    setExpanded(false);
    setActive((current) => (current + direction + testimonials.length) % testimonials.length);
  };
  const jump = (index: number) => {
    setExpanded(false);
    setActive(index);
  };
  const cardRef = useRef<HTMLElement | null>(null);
  const toggleExpanded = () => {
    setExpanded((value) => !value);
    requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  };

  return (
    <section className="home-white-band py-16 md:py-24" aria-labelledby="seller-experiences-heading">
      <div className="container mx-auto px-6">
        <div className="grid gap-6 sm:gap-12 lg:grid-cols-[1fr_2fr] lg:gap-12 lg:items-center">
          <div className="contents sm:flex sm:flex-col sm:items-start">
            <div className="order-1 sm:order-none">
            <p className="text-xs uppercase text-gold mb-5 border-b border-gold pb-2">Client experiences</p>
            <h2 id="seller-experiences-heading" className="font-display font-normal text-architectural text-3xl md:text-4xl leading-relaxed max-w-sm">
              Clients first.<br />Proven results.
            </h2>
            </div>
            <div className="order-3 -mt-2 flex items-center justify-center gap-4 sm:order-none sm:mt-8">
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-none text-foreground hover:bg-transparent hover:text-gold [&_svg]:!size-7" aria-label="Previous client review" title="Previous client review" onClick={() => move(-1)}>
                <ArrowLeft strokeWidth={1} aria-hidden="true" />
              </Button>
              <span className="text-sm text-muted-foreground tabular-nums" aria-live="polite" aria-atomic="true">
                {String(active + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
              </span>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-none text-foreground hover:bg-transparent hover:text-gold [&_svg]:!size-7" aria-label="Next client review" title="Next client review" onClick={() => move(1)}>
                <ArrowRight strokeWidth={1} aria-hidden="true" />
              </Button>
            </div>
            <Button asChild variant="link" className="order-4 justify-self-center h-auto rounded-none p-0 font-normal text-foreground hover:text-gold sm:order-none sm:mt-7">
              <Link to="/reviews">Read more reviews <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>

          <div
            className="seller-review-deck order-2 sm:order-none relative grid py-2 sm:py-6 outline-none focus-visible:ring-1 focus-visible:ring-ring"
            role="region"
            aria-roledescription="carousel"
            aria-label="Client reviews"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                move(event.key === "ArrowLeft" ? -1 : 1);
              }
            }}
            onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
            onTouchEnd={(event) => {
              const end = event.changedTouches[0]?.clientX;
              if (touchStart.current !== null && end !== undefined && Math.abs(end - touchStart.current) > 60) {
                move(end < touchStart.current ? 1 : -1);
              }
              touchStart.current = null;
            }}
          >
              {testimonials.map((review, index) => {
                const position = (index - active + testimonials.length) % testimonials.length;
                const front = position === 0;
                return (
                <figure
                  key={review.name}
                  ref={front ? cardRef : undefined}
                  data-pos={position > 3 ? "hidden" : position}
                  className={`seller-review-card col-start-1 row-start-1 m-0 relative w-[96%] sm:w-[76%] sm:min-h-[580px] p-5 sm:p-8 md:p-10 bg-background text-foreground flex flex-col sm:justify-between${expanded && front ? " is-expanded" : ""}`}
                  aria-hidden={!front}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${testimonials.length}`}
                >
                  <div className="flex items-start justify-between mb-3 sm:mb-6">
                    <span className="font-display text-5xl sm:text-7xl leading-none" style={{ color: "#E60000" }} aria-hidden="true">“</span>
                    <span className="font-display text-sm" style={{ color: "#E60000" }}>{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  {!front && position <= 3 && (
                    <Button variant="ghost" className="absolute inset-0 w-full h-full rounded-none p-0 hover:bg-transparent" tabIndex={-1} aria-label={`Show review by ${review.name}`} onClick={() => jump(index)} />
                  )}
                  <blockquote className={`seller-review-copy seller-review-quote font-sans font-light text-foreground text-lg md:text-2xl leading-[1.55] sm:leading-[1.85] sm:flex-1${expanded && front ? " is-expanded" : ""}`}>
                    <p>{review.quote}</p>
                  </blockquote>
                  {front && review.quote.length > 240 && (
                    <Button
                      variant="link"
                      onClick={toggleExpanded}
                      aria-expanded={expanded}
                      className="seller-review-expand sm:hidden mt-3 self-start h-auto rounded-none px-0 py-1 font-display text-xs text-gold"
                    >
                      {expanded ? "Show less" : "Read full review"}
                    </Button>
                  )}
                  <figcaption className="seller-review-copy pt-5 sm:pt-10">
                    <span className="block w-10 h-px mb-3 sm:mb-5" style={{ background: "#E60000" }} aria-hidden="true" />
                    <p className="font-display text-lg md:text-2xl text-foreground">{review.name}</p>
                    <p className="mt-2 text-xs uppercase text-gold">{review.type}</p>
                    <p className="mt-2 text-sm text-muted-foreground font-light">{review.context}</p>
                  </figcaption>
                </figure>
              ); })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SellerTestimonials;
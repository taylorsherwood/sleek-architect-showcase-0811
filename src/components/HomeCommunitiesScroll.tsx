import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import NeighborhoodMedian from "@/components/NeighborhoodMedian";
import { Button } from "@/components/ui/button";

import card78746 from "@/assets/barton-creek-estate-new.webp";
import cardRollingwood from "@/assets/community-rollingwood.webp";
import cardOldEnfield from "@/assets/pemberton-heights.webp";
import cardWestlake from "@/assets/community-westlake-new.webp";
import cardDavenport from "@/assets/davenport-ranch-estate.webp";
import cardSpanishOaks from "@/assets/spanish-oaks-estate.webp";

const NEIGHBORHOODS = [
  { name: "Barton Creek", image: card78746, slug: "barton-creek", note: "Hill Country estates above the greenbelt" },
  { name: "Rollingwood", image: cardRollingwood, slug: "rollingwood", note: "Quiet streets minutes from downtown" },
  { name: "Old Enfield", image: cardOldEnfield, slug: "old-enfield", note: "Historic central Austin architecture" },
  { name: "West Lake Hills", image: cardWestlake, slug: "westlake-hills", note: "Eanes ISD and wooded hillside lots" },
  { name: "Tarrytown", image: cardDavenport, slug: "tarrytown", note: "Lake Austin access, close to the core" },
  { name: "Spanish Oaks", image: cardSpanishOaks, slug: "spanish-oaks", note: "Gated golf living in the hills" },
];
const N = NEIGHBORHOODS.length;

/** An unframed neighborhood atlas, separate from the featured property deck. */
const HomeCommunitiesScroll = () => {
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [canAdvance, setCanAdvance] = useState(true);
  const [paused, setPaused] = useState(false);
  const interacting = useRef(false);
  const resumeAt = useRef(0);

  useEffect(() => {
    const element = rail.current;
    if (!element || paused) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
    }, { threshold: 0.5 });
    observer.observe(element);
    const timer = window.setInterval(() => {
      if (!visible || document.hidden || motion.matches || interacting.current || Date.now() < resumeAt.current) return;
      const first = element.firstElementChild;
      if (!(first instanceof HTMLElement)) return;
      const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
      const step = first.offsetWidth + gap;
      const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 2;
      element.scrollTo({ left: atEnd ? 0 : (Math.round(element.scrollLeft / step) + 1) * step, behavior: "smooth" });
    }, 4500);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [paused]);

  const holdScrolling = () => { resumeAt.current = Date.now() + 6500; };
  const go = (direction: number) => {
    holdScrolling();
    const element = rail.current;
    if (!element) return;
    const next = Math.max(0, Math.min(N - 1, active + direction));
    const card = element.children[next];
    if (!(card instanceof HTMLElement)) return;
    element.scrollTo({
      left: card.offsetLeft - element.offsetLeft,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <div
      className="container mx-auto px-6"
      onMouseEnter={() => { interacting.current = true; }}
      onMouseLeave={() => { interacting.current = false; holdScrolling(); }}
      onFocusCapture={() => { interacting.current = true; }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          interacting.current = false;
          holdScrolling();
        }
      }}
      onPointerDown={holdScrolling}
      onWheel={holdScrolling}
    >
      <div
        ref={rail}
        className="home-atlas-rail"
        aria-label="Featured Austin communities"
        onScroll={() => {
          const element = rail.current;
          const first = element?.firstElementChild;
          if (!element || !(first instanceof HTMLElement)) return;
          const gap = parseFloat(getComputedStyle(element).columnGap) || 0;
          setActive(Math.min(N - 1, Math.round(element.scrollLeft / (first.offsetWidth + gap))));
          setCanAdvance(element.scrollLeft + element.clientWidth < element.scrollWidth - 2);
        }}
      >
        {NEIGHBORHOODS.map((n, i) => {
          return (
            <Link
              key={n.slug}
              to={`/communities/${n.slug}`}
              aria-label={`Explore ${n.name}, Austin community`}
              className="home-atlas-card group"
            >
              <div className="home-atlas-image">
                <img src={n.image} alt={`${n.name} Austin neighborhood`} className="w-full h-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.02]" loading="lazy" decoding="async" />
              </div>
              <div className="home-atlas-caption">
                <div className="flex items-baseline justify-between gap-4 mb-3">
                  <span className="text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <NeighborhoodMedian area={n.slug} className="text-xs text-muted-foreground text-right" />
                </div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display font-normal text-xl md:text-2xl leading-tight">{n.name}</h3>
                  <ArrowRight className="w-5 h-5 shrink-0 text-gold mt-1" aria-hidden="true" />
                </div>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{n.note}</p>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-7 flex items-center justify-between gap-6">
        <span className="text-xs text-muted-foreground">{String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="icon" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Resume community scrolling" : "Pause community scrolling"} title={paused ? "Resume community scrolling" : "Pause community scrolling"} className="rounded-none text-foreground hover:text-gold motion-reduce:hidden">{paused ? <Play /> : <Pause />}</Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => go(-1)} disabled={active === 0} aria-label="Previous community" title="Previous community" className="rounded-none text-foreground hover:text-gold"><ArrowLeft /></Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => go(1)} disabled={!canAdvance} aria-label="Next community" title="Next community" className="rounded-none text-foreground hover:text-gold"><ArrowRight /></Button>
        </div>
      </div>
    </div>
  );
};
export default HomeCommunitiesScroll;

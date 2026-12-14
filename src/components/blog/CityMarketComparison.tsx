import { useEffect, useRef, useState } from "react";
import { articleMarketComparison } from "@/lib/articleMarketComparison";

type Market = ReturnType<typeof articleMarketComparison>[number];

const TICK_COUNT = 41;
const ticks = Array.from({ length: TICK_COUNT }, (_, index) => ({
  position: (index / (TICK_COUNT - 1)) * 100,
  major: index % 10 === 0,
}));

function MarketBalance({ name, balance, signals, delay }: Pick<Market, "name" | "balance" | "signals"> & { delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const score = Math.max(0, Math.min(100, balance.score));

  return (
    <div ref={ref} className="relative flex flex-col md:px-10 md:first:pl-0 md:last:pr-0 lg:px-14 lg:first:pl-0 lg:last:pr-0">
      <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{name}</p>
      <p className="mt-4 font-display text-3xl font-normal leading-tight text-foreground lg:text-4xl">{balance.label}</p>

      <div
        role="meter"
        aria-label={`${name} buyer-seller market balance`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-valuetext={`${balance.label}; position toward the buyer advantage end favors buyers`}
        className="mt-8"
      >
        <div className="relative flex h-8 items-center justify-between" aria-hidden="true">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-chart-sold" />
          {ticks.map(({ position, major }) => (
            <span
              key={position}
              className={`relative z-10 rounded-full ${position <= score ? "bg-chart-new" : "bg-chart-sold"}`}
              style={{ height: major ? "5px" : "3px", width: major ? "5px" : "3px" }}
            />
          ))}
          <span
            className={`absolute left-0 top-1/2 z-20 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-active ring-4 ring-secondary ${shown && !reduced ? "cmc-marker-pulse" : ""}`}
            style={{
              left: `${shown ? score : 0}%`,
              transition: reduced ? "none" : `left 1.6s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
              animationDelay: `${delay + 1700}ms`,
            }}
          />
        </div>
        <div className="mt-3 flex justify-between gap-4 text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
          <span>Buyer advantage</span>
          <span>Seller advantage</span>
        </div>
      </div>

      <dl className="mt-8">
        {signals.slice(0, 3).map(({ label, value }) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-t border-foreground/15 py-4">
            <dt className="text-[11px] leading-relaxed text-muted-foreground">{label}</dt>
            <dd className="shrink-0 font-display text-lg text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

type Props = { body: string | string[]; cities?: string[]; title?: string; retrieved?: string };

export default function CityMarketComparison({ body, cities, title = "Austin & Dallas", retrieved = "December 4, 2026" }: Props) {
  const markets = articleMarketComparison(body, cities);
  if (markets.length !== 2) return null;

  return (
    <section
      className="relative my-10 overflow-hidden border-y border-foreground/10 bg-secondary px-6 py-10 text-foreground sm:px-8 md:my-14 md:px-10 md:py-12"
      aria-label={`${title.replace("&", "and")} market conditions`}
    >
      <div className="absolute inset-x-0 top-0 h-0.5 origin-left bg-gold" aria-hidden="true" />
      <header className="mb-12 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.24em] text-gold">Market conditions</p>
          <h2 className="max-w-xl font-display text-3xl font-normal leading-[1.15] text-foreground md:text-4xl">{title}: the buyer-seller balance</h2>
        </div>
        <p className="max-w-56 text-xs leading-relaxed text-muted-foreground md:text-right">Where buyers have room to negotiate, and where sellers hold the edge.</p>
      </header>

      <div className="grid gap-14 md:grid-cols-2 md:gap-0 md:divide-x md:divide-foreground/15">
        {markets.map(({ name, balance, signals }, index) => (
          <MarketBalance key={name} name={name} balance={balance} signals={signals} delay={index * 220} />
        ))}
      </div>

      <footer className="ev-chart-footer mt-12 border-t border-foreground/15 pt-6 md:mt-16">
        <p className="max-w-3xl text-xs leading-relaxed text-muted-foreground">Calculated from inventory, days on market, sale-to-list price and above-list sales using the same scoring method for both cities. A dated comparison, not a live reading or a forecast.</p>
        <p className="mt-4 text-[0.65rem] uppercase leading-relaxed tracking-[0.2em] text-muted-foreground">AgentIntel · Redfin Data Center · All residential property types · 12 months ending October 31, 2026 · Retrieved {retrieved}</p>
      </footer>
    </section>
  );
}

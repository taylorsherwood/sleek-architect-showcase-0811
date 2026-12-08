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

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
  const transition = `1.6s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;

  return (
    <div ref={ref} className="relative flex flex-col md:px-10 md:first:pl-0 md:last:pr-0 lg:px-14 lg:first:pl-0 lg:last:pr-0">
      <div
        className="transition-all duration-1000 ease-out"
        style={{ opacity: shown ? 1 : 0, transform: shown ? "translateY(0)" : "translateY(18px)", transitionDelay: `${delay}ms` }}
      >
        <p className="text-[10px] uppercase tracking-[0.24em] text-primary-foreground/60">{name}</p>
        <div className="mt-5 flex items-end justify-between gap-5">
          <p className="font-display text-7xl font-light leading-none tracking-[-0.03em] text-primary-foreground md:text-8xl">
            {score}<span className="ml-2 align-top font-sans text-[10px] font-normal tracking-[0.16em] text-primary-foreground/50">/ 100</span>
          </p>
          <p className="max-w-24 pb-1 text-right font-display text-lg leading-tight text-primary-foreground md:text-xl">{balance.label}</p>
        </div>
      </div>

      <div
        role="meter"
        aria-label={`${name} buyer-seller market balance`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
        aria-valuetext={`${balance.label}, ${score} out of 100; lower scores favor buyers`}
        className="mt-10"
      >
        <div className="mb-4 flex justify-between gap-4 text-[9px] uppercase tracking-[0.18em] text-primary-foreground/60">
          <span>Buyer advantage</span>
          <span>Seller advantage</span>
        </div>
        <div className="relative flex h-8 items-center justify-between" aria-hidden="true">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-primary-foreground/15" />
          {ticks.map(({ position, major }, index) => {
            const active = position <= score;
            return (
              <span
                key={position}
                className={`relative z-10 w-px origin-center ${active ? "bg-gold" : "bg-primary-foreground/25"}`}
                style={{
                  height: major ? "28px" : "12px",
                  transform: shown ? "scaleY(1)" : "scaleY(0.15)",
                  transition: `transform 0.8s cubic-bezier(0.22, 1, 0.36, 1) ${delay + (active ? index * 24 : 0)}ms`,
                }}
              />
            );
          })}
          <span
            className="absolute top-1/2 z-20 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold ring-4 ring-primary"
            style={{ left: `${shown ? score : 0}%`, transition: `left ${transition}` }}
          />
        </div>
        <div className="mt-3 flex justify-between text-[9px] tabular-nums text-primary-foreground/40" aria-hidden="true">
          <span>0</span><span>50</span><span>100</span>
        </div>
      </div>

      <dl className="mt-8">
        {signals.slice(0, 3).map(({ label, value }, index) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-4 border-t border-primary-foreground/15 py-4 transition-all duration-700 ease-out"
            style={{
              opacity: shown ? 1 : 0,
              transform: shown ? "translateY(0)" : "translateY(10px)",
              transitionDelay: `${delay + 650 + index * 120}ms`,
            }}
          >
            <dt className="text-[11px] leading-relaxed text-primary-foreground/60">{label}</dt>
            <dd className="shrink-0 font-display text-lg text-primary-foreground">{value}</dd>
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
      className="relative my-10 overflow-hidden bg-primary px-6 py-10 text-primary-foreground sm:px-8 md:my-14 md:px-10 md:py-12"
      aria-label={`${title.replace("&", "and")} market conditions`}
    >
      <div className="absolute inset-x-0 top-0 h-0.5 origin-left bg-gold" aria-hidden="true" />
      <header className="mb-12 flex flex-col gap-5 md:mb-16 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.24em] text-gold">Market conditions</p>
          <h2 className="max-w-xl font-display text-3xl font-normal leading-[1.15] text-primary-foreground md:text-4xl">{title}: the buyer-seller balance</h2>
        </div>
        <p className="max-w-56 text-xs leading-relaxed text-primary-foreground/60 md:text-right">Four signals. One shared scale. A clear view of where leverage sits.</p>
      </header>

      <div className="grid gap-14 md:grid-cols-2 md:gap-0 md:divide-x md:divide-primary-foreground/15">
        {markets.map(({ name, balance, signals }, index) => (
          <MarketBalance key={name} name={name} balance={balance} signals={signals} delay={index * 220} />
        ))}
      </div>

      <footer className="mt-12 border-t border-primary-foreground/15 pt-6 md:mt-16">
        <p className="max-w-3xl text-xs leading-relaxed text-primary-foreground/60">Calculated from inventory, days on market, sale-to-list price and above-list sales using the same scoring method for both cities. A dated comparison, not a live reading or a forecast.</p>
        <p className="mt-4 text-[0.65rem] uppercase leading-relaxed tracking-[0.2em] text-primary-foreground/50">AgentIntel · Redfin Data Center · All residential property types · 12 months ending October 31, 2026 · Retrieved {retrieved}</p>
      </footer>
    </section>
  );
}

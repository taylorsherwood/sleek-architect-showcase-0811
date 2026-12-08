import { useEffect, useRef, useState } from "react";
import { articleMarketComparison } from "@/lib/articleMarketComparison";

type Market = ReturnType<typeof articleMarketComparison>[number];

function MarketGauge({ name, balance, signals, delay }: Pick<Market, "name" | "balance" | "signals"> & { delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const score = Math.max(0, Math.min(100, balance.score));
  const value = shown ? score : 0;
  const ease = { transition: `all 1.6s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms` };
  return (
    <div ref={ref} className="flex flex-col items-center text-center md:px-10">
      <p className="mb-6 text-[11px] uppercase tracking-[0.24em] text-muted-foreground">{name}</p>
      <div role="meter" aria-label={`${name} buyer-seller market balance`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-valuetext={`${balance.label}, ${score} out of 100; lower scores favor buyers`} className="relative w-full max-w-[280px]">
        <svg viewBox="0 0 200 112" className="w-full overflow-visible" aria-hidden="true">
          <path d="M 14 100 A 86 86 0 0 1 186 100" fill="none" className="stroke-foreground/10" strokeWidth="1" />
          <path d="M 22 100 A 78 78 0 0 1 178 100" fill="none" className="stroke-foreground/10" strokeWidth="6" strokeLinecap="round" pathLength={100} />
          <path d="M 22 100 A 78 78 0 0 1 178 100" fill="none" stroke="#b9a06c" strokeWidth="6" strokeLinecap="round" pathLength={100} strokeDasharray="100" style={{ ...ease, strokeDashoffset: 100 - value }} />
          {[38, 62].map((t) => { const a = Math.PI * (1 - t / 100); return <line key={t} x1={100 + 66 * Math.cos(a)} y1={100 - 66 * Math.sin(a)} x2={100 + 72 * Math.cos(a)} y2={100 - 72 * Math.sin(a)} className="stroke-foreground/30" strokeWidth="1" />; })}
          <g style={{ ...ease, transform: `rotate(${value * 1.8 - 90}deg)`, transformOrigin: "100px 100px" }}>
            <line x1="100" y1="100" x2="100" y2="34" className="stroke-foreground" strokeWidth="1.25" strokeLinecap="round" />
            <circle cx="100" cy="100" r="4" className="fill-foreground" />
          </g>
        </svg>
        <div className="mt-1 flex justify-between text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <span>Buyer</span><span>Seller</span>
        </div>
      </div>
      <p className="mt-6 font-display text-5xl font-light leading-none text-foreground">{score}<span className="ml-1 align-top text-xs font-normal text-muted-foreground">/100</span></p>
      <p className="mt-3 font-display text-lg text-foreground">{balance.label}</p>
      <dl className="mt-8 w-full max-w-[280px] text-xs">
        {signals.slice(0, 3).map(({ label, value: v }, j) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-t border-border/50 py-3" style={{ transition: `opacity 0.8s ease ${delay + 600 + j * 120}ms`, opacity: shown ? 1 : 0.35 }}>
            <dt className="text-left text-muted-foreground">{label}</dt>
            <dd className="shrink-0 text-foreground">{v}</dd>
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
    <section className="my-10 border-y border-border/50 py-8 md:my-14 md:py-10" aria-label={`${title.replace("&", "and")} market conditions`}>
      <p className="mb-3 text-xs uppercase text-gold">Market conditions</p>
      <h2 className="mb-12 font-display text-2xl font-normal text-foreground">{title}: the buyer-seller balance</h2>
      <div className="grid gap-12 md:grid-cols-2 md:gap-0 md:divide-x md:divide-border/60">
        {markets.map(({ name, balance, signals }, i) => (
          <MarketGauge key={name} name={name} balance={balance} signals={signals} delay={i * 180} />
        ))}
      </div>
      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">Calculated from inventory, days on market, sale-to-list price and above-list sales using the same scoring method for both cities. A dated comparison, not a live reading or a forecast.</p>
      <p className="mt-3 text-[0.65rem] uppercase leading-relaxed text-muted-foreground">AgentIntel · Redfin Data Center · All residential property types · 12 months ending October 31, 2026 · Retrieved {retrieved}</p>
    </section>
  );
}
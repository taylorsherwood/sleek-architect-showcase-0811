import { articleMarketComparison } from "@/lib/articleMarketComparison";

type Props = { body: string | string[]; cities?: string[]; title?: string; retrieved?: string };

export default function CityMarketComparison({ body, cities, title = "Austin & Dallas", retrieved = "December 4, 2026" }: Props) {
  const markets = articleMarketComparison(body, cities);
  if (markets.length !== 2) return null;
  return (
    <section className="my-10 border-y border-border/50 py-8 md:my-14 md:py-10" aria-label={`${title.replace("&", "and")} market conditions`}>
      <p className="mb-3 text-xs uppercase text-gold">Market conditions</p>
      <h2 className="mb-8 font-display text-2xl font-normal text-foreground">{title}: the buyer-seller balance</h2>
      <div className="grid gap-10 md:grid-cols-2 md:gap-12">
        {markets.map(({ name, balance, signals }) => (
          <div key={name}>
            <p className="mb-2 text-sm text-muted-foreground">{name}</p>
            <p className="mb-6 font-display text-xl text-foreground">{balance.label}</p>
            <div role="meter" aria-label={`${name} buyer-seller market balance`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={balance.score} aria-valuetext={`${balance.label}, ${balance.score} out of 100; lower scores favor buyers`}>
              <div className="relative h-2 bg-muted">
                <div className="absolute inset-y-0 left-0 w-[38%] bg-primary/15" />
                <div className="absolute inset-y-0 right-0 w-[38%] bg-primary/30" />
                <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold ring-4 ring-background" style={{ left: `${balance.score}%` }} />
              </div>
              <div className="mt-4 flex justify-between gap-2 text-[10px] text-muted-foreground">
                <span>Buyer advantage</span><span>Balanced</span><span>Seller advantage</span>
              </div>
            </div>
            <dl className="mt-6 space-y-3 text-xs">
              {signals.slice(0, 3).map(({ label, value }) => (
                <div key={label} className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="shrink-0 text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-8 text-xs leading-relaxed text-muted-foreground">Calculated from inventory, days on market, sale-to-list price and above-list sales using the same scoring method for both cities. A dated comparison, not a live reading or a forecast.</p>
      <p className="mt-3 text-[0.65rem] uppercase leading-relaxed text-muted-foreground">AgentIntel · Redfin Data Center · All residential property types · 12 months ending October 31, 2026 · Retrieved {retrieved}</p>
    </section>
  );
}
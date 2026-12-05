import type { MetricSeries } from "@/lib/agentIntel";
import { computeMarketBalance } from "@/lib/marketBalance";

/** Read both city gauges from the article's own matched-source table. */
export function articleMarketComparison(body: string) {
  const rows = body.split("\n").map(line => line.split("|").map(cell => cell.trim()));
  const header = rows[0];
  if (!header?.[0]?.includes("Oct 31, 2026")) return [];
  const definitions = [
    ["Months of inventory", "months_of_inventory"],
    ["Median days on market", "median_days_on_market"],
    ["Sale price as % of final list price", "sales_to_list_ratio"],
    ["Share sold above final list price", "sold_above_list_rate"],
  ];
  return ["City of Austin", "City of Dallas"].flatMap(name => {
    const column = header.indexOf(name);
    if (column < 0) return [];
    const metrics: Record<string, MetricSeries> = {};
    const signals = definitions.flatMap(([label, key]) => {
      const value = rows.find(row => row[0] === label)?.[column];
      if (!value) return [];
      const numeric = Number(value.replace("%", ""));
      if (!Number.isFinite(numeric)) return [];
      metrics[key] = { latest: numeric, latest_date: "2026-10-31", latest_formatted: value, points: [] };
      return [{ label, value }];
    });
    // A head-to-head comparison requires all four identical signals.
    if (signals.length !== definitions.length) return [];
    const balance = computeMarketBalance(metrics);
    return balance ? [{ name, balance, signals }] : [];
  });
}
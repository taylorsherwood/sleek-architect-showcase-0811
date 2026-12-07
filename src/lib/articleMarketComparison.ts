import type { MetricSeries } from "@/lib/agentIntel";
import { computeMarketBalance } from "@/lib/marketBalance";

const definitions = [
  ["Months of inventory", "months_of_inventory"],
  ["Median days on market", "median_days_on_market"],
  ["Sale price as % of final list price", "sales_to_list_ratio"],
  ["Share sold above final list price", "sold_above_list_rate"],
] as const;

/**
 * Read city gauges from an article's own matched-source tables. The first
 * table sets the period; a signal may come from any supplied table that has
 * a column for the city.
 */
export function articleMarketComparison(
  body: string | string[],
  cities: string[] = ["City of Austin", "City of Dallas"],
) {
  const tables = (Array.isArray(body) ? body : [body]).map(table =>
    table.split("\n").map(line => line.split("|").map(cell => cell.trim())),
  );
  if (!tables[0]?.[0]?.[0]?.includes("Oct 31, 2026")) return [];
  return cities.flatMap(name => {
    const metrics: Record<string, MetricSeries> = {};
    const signals = definitions.flatMap(([label, key]) => {
      for (const rows of tables) {
        const column = rows[0]?.indexOf(name) ?? -1;
        const value = column > 0 ? rows.find(row => row[0] === label)?.[column] : undefined;
        if (!value) continue;
        const numeric = Number(value.replace("%", ""));
        if (!Number.isFinite(numeric)) return [];
        metrics[key] = { latest: numeric, latest_date: "2026-10-31", latest_formatted: value, points: [] };
        return [{ label, value }];
      }
      return [];
    });
    // A head-to-head comparison requires all four identical signals.
    if (signals.length !== definitions.length) return [];
    const balance = computeMarketBalance(metrics);
    return balance ? [{ name, balance, signals }] : [];
  });
}

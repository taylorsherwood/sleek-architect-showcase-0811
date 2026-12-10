import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { austinNovemberSales, austinTrailingSales } from "../src/data/homeSales2010LowCharts";

const source = readFileSync("src/data/seoBlogPosts.ts", "utf8");
const start = source.indexOf('    id: "home-sales-2010-low-austin-housing-market"');
const article = source.slice(start, source.indexOf("\n    id:", start + 10));
const newPostLink = "/blog/home-sales-2010-low-austin-housing-market";
const payment = (principal: number, annualRate: number) => {
  const monthlyRate = annualRate / 100 / 12;
  return principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -360));
};

describe("December 2026 national and Austin home sales article", () => {
  test("contains the supplied 19 tables, two charts and eight FAQs without em dashes", () => {
    expect(article.match(/:::compare-table/g)).toHaveLength(19);
    expect(article.match(/:::home-sales-line-chart/g)).toHaveLength(1);
    expect(article.match(/:::home-sales-bar-chart/g)).toHaveLength(1);
    expect(article.match(/^Q: /gm)).toHaveLength(8);
    expect(article).not.toContain("—");
  });

  test("shows the Greater Austin all-price-points balance gauge above the key takeaways", () => {
    const gauge = article.indexOf(":::intel-gauge-austin-metro");
    const takeaways = article.indexOf("class: key-takeaways");
    expect(gauge).toBeGreaterThan(-1);
    expect(takeaways).toBeGreaterThan(gauge);
    expect(article.slice(gauge, takeaways)).toContain(":::\n\n:::callout\nlabel: Key takeaways");
  });

  test("uses the supplied national low and Austin trailing-12-month figures", () => {
    expect(article).toContain("3.49 million");
    expect(article).toContain("slowest pace since July 2010");
    expect(article).toContain("10,610");
    expect(article).toContain("+4.7% (10,610 sales)");
    expect(article).toContain("Median sale price | $409,400 (−0.1%) | $535,000 (−4.5%) | $382,783 (−10.5%)");
  });

  test("charts retain the May 2025 low, November 2026 latest value and 2026 November closings", () => {
    expect(austinTrailingSales.find(([month]) => month === "2025-05")?.[1]).toBe(9757);
    expect(Math.min(...austinTrailingSales.map(([, value]) => value))).toBe(9757);
    expect(austinTrailingSales.at(-1)).toEqual(["2026-11", 10610]);
    expect(austinNovemberSales.at(-1)).toEqual([2026, 573]);
    expect(Math.min(...austinNovemberSales.map(([, value]) => value))).toBe(573);
  });

  test("worked buydown example rounds to $3,126, $2,862 and $264 monthly savings", () => {
    const fullPrice = Math.round(payment(460000, 7.21));
    const negotiatedWithBuydown = Math.round(payment(443026, 6.71));
    expect(fullPrice).toBe(3126);
    expect(negotiatedWithBuydown).toBe(2862);
    expect(fullPrice - negotiatedWithBuydown).toBe(264);
    expect(article).toContain("6.71% (assumed)");
    expect(article).toContain("lender pricing");
  });

  test("illustrative seller carrying costs total $3,366 per month", () => {
    const monthlyCosts = [1333, 300, 400, 1333];
    expect(monthlyCosts.reduce((sum, value) => sum + value, 0)).toBe(3366);
    expect(article).toContain("Total per month | $3,366");
    expect(article).toContain("Two extra months on the market cost about $6,700");
  });

  test("all four requested related articles link to the new post", () => {
    for (const id of [
      "austin-housing-market-forecast-2027",
      "should-i-sell-my-house-now-or-wait-austin",
      "how-to-buy-home-austin-buyers-market-2026",
    ]) {
      const postStart = source.indexOf(`    id: "${id}"`);
      const related = source.slice(postStart, source.indexOf("\n    id:", postStart + 10));
      expect(related).toContain(newPostLink);
    }
    const legacy = readFileSync("src/data/blogPosts.ts", "utf8");
    const postStart = legacy.indexOf('    id: "austin-mortgage-rate-impact"');
    const related = legacy.slice(postStart, legacy.indexOf("\n    id:", postStart + 10));
    expect(related).toContain(newPostLink);
  });
});

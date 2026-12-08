import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { articleMarketComparison } from "../src/lib/articleMarketComparison";

const source = readFileSync("src/data/seoBlogPosts.ts", "utf8");
const dallasPost = source.slice(source.indexOf('id: "austin-vs-dallas"'));
const table = dallasPost.split("Measure (12 months to Oct 31, 2026)")[1]?.split(":::")[0];
if (!table) throw new Error("Missing matched Austin/Dallas comparison table");
const body = `Measure (12 months to Oct 31, 2026)${table}`;

test("Austin uses its city data and the shared four-signal score", () => {
  const austin = articleMarketComparison(body)[0];
  expect(austin?.name).toBe("City of Austin");
  expect(austin?.signals.map(signal => signal.value)).toEqual(["5.70", "69", "96.8%", "12.5%"]);
  expect(austin?.balance).toEqual({ score: 21, label: "Buyer's Market", contributing: 4 });
});
test("Dallas uses its city data, not Austin or Fort Worth", () => {
  const dallas = articleMarketComparison(body)[1];
  expect(dallas?.name).toBe("City of Dallas");
  expect(dallas?.signals.map(signal => signal.value)).toEqual(["5.55", "53", "96.8%", "14.5%"]);
  expect(dallas?.balance).toEqual({ score: 29, label: "Buyer's Market", contributing: 4 });
});
test("incomplete or unmatched tables do not produce fabricated readings", () => {
  expect(articleMarketComparison("Other period | City of Austin | City of Dallas")).toEqual([]);
  expect(articleMarketComparison(body.replace("Months of inventory", "Missing inventory"))).toEqual([]);
});
test("San Antonio gauge combines its matched price and negotiation tables", () => {
  const start = source.indexOf('id: "austin-vs-san-antonio"');
  const post = source.slice(start, source.indexOf("\n  },\n", start));
  const tables = ["Measure (12 months to Oct 31, 2026)", "Negotiation signal (12 months to Oct 31, 2026)"].map(
    prefix => prefix + post.split(prefix)[1].split(":::")[0],
  );
  const [austin, sanAntonio] = articleMarketComparison(tables, ["City of Austin", "City of San Antonio"]);
  expect(austin?.signals.map(s => s.value)).toEqual(["5.70", "69", "96.8%", "12.5%"]);
  expect(sanAntonio?.name).toBe("City of San Antonio");
  expect(sanAntonio?.signals.map(s => s.value)).toEqual(["6.03", "75", "96.6%", "14.0%"]);
});
test("Houston gauge reads its own city columns from matched tables", () => {
  const start = source.indexOf('id: "houston-vs-austin"');
  const post = source.slice(start, source.indexOf("\n  },\n", start));
  const tables = ["Measure (12 months to Oct 31, 2026)", "Negotiation signal (12 months to Oct 31, 2026)"].map(
    prefix => prefix + post.split(prefix)[1].split(":::")[0],
  );
  const [houston, austin] = articleMarketComparison(tables, ["City of Houston", "City of Austin"]);
  expect(houston?.name).toBe("City of Houston");
  expect(houston?.signals.map(s => s.value)).toEqual(["6.03", "54", "96.7%", "12.8%"]);
  expect(austin?.signals.map(s => s.value)).toEqual(["5.70", "69", "96.8%", "12.5%"]);
  expect(houston?.balance?.score).toBe(24);
  expect(austin?.balance?.score).toBe(21);
});

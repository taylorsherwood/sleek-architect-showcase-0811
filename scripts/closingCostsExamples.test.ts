import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const source = readFileSync("src/data/seoBlogPosts.ts", "utf8");
const start = source.indexOf('id: "closing-costs-in-texas"');
const article = source.slice(start, source.indexOf('id: "first-time-home-buyer-austin"', start));
const amount = (value: string) => Number(value.replace(/[^\d.-]/g, ""));

test("2026 title premiums match the supplied TDI formulas and eight policy amounts", () => {
  const table = article.split("Owner's policy amount | Basic premium\n")[1]?.split(":::")[0];
  if (!table) throw new Error("Missing title premium figures");
  const rows = table.trim().split("\n").map(row => row.split(" | "));
  expect(rows.map(row => amount(row[0].split(" (")[0]))).toEqual([300000, 440000, 566485, 750000, 1000000, 1500000, 1850000, 3000000]);
  expect(rows.map(row => amount(row[1]))).toEqual([1768, 2460, 3084, 3991, 5226, 7256, 8677, 13346]);
  for (const row of rows) {
    const policy = amount(row[0].split(" (")[0]);
    const premium = policy <= 1000000 ? 780 + (policy - 100000) * 0.00494 : 5226 + (policy - 1000000) * 0.00406;
    expect(amount(row[1])).toBe(Math.round(premium));
  }
});

test("Austin's six calculable closing items total $5,802.09 before the $1,922 tax credit", () => {
  const table = article.split("Buyer line item | Amount | Basis\n")[1]?.split(":::")[0];
  if (!table) throw new Error("Missing Austin closing example");
  const rows = table.trim().split("\n").map(row => row.split(" | "));
  expect(rows.slice(0, 6).map(row => amount(row[1]))).toEqual([100, 126.25, 3, 101, 1521.84, 3950]);
  expect(amount(rows[6][1])).toBe(5802.09);
  expect(Math.round(rows.slice(0, 6).reduce((sum, row) => sum + amount(row[1]), 0) * 100)).toBe(580209);
  expect(amount(rows[7][1])).toBe(-1922);
});

test("78746's six calculable closing items total $15,962.71 before the $5,075 tax credit", () => {
  const table = article.split("Buyer line item | Amount | Basis\n")[2]?.split(":::")[0];
  if (!table) throw new Error("Missing 78746 closing example");
  const rows = table.trim().split("\n").map(row => row.split(" | "));
  expect(rows.slice(0, 6).map(row => amount(row[1]))).toEqual([100, 358.75, 3, 101, 4969.96, 10430]);
  expect(amount(rows[6][1])).toBe(15962.71);
  expect(Math.round(rows.slice(0, 6).reduce((sum, row) => sum + amount(row[1]), 0) * 100)).toBe(1596271);
  expect(amount(rows[7][1])).toBe(-5075);
});
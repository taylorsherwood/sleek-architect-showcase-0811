import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
const source = readFileSync("src/data/seoBlogPosts.ts", "utf8");
const start = source.indexOf('id: "is-it-a-good-time-to-buy-a-house-in-austin"');
const article = source.slice(start, source.indexOf('id: "cost-of-living-in-austin"', start));
const payment = (principal: number, rate: number) => {
  const monthly = rate / 100 / 12;
  return principal * monthly / (1 - (1 + monthly) ** -360);
};
test("supplied median-home examples use $453,200 principal and the four stated rates", () => {
  const body = article.split("Scenario | Rate | Monthly principal and interest | Difference vs today\n")[1]?.split(":::")[0];
  if (!body) throw new Error("Missing payment examples");
  const rows = body.trim().split("\n").map(row => row.split(" | "));
  expect(rows.map(row => Number(row[1].replace("%", "")))).toEqual([5.98, 6.19, 7.21, 7.4]);
  expect(rows.map(row => row[2])).toEqual(["$2,711", "$2,773", "$3,079", "$3,138"]);
  for (const row of rows) expect(Number(row[2].replace(/[$,]/g, ""))).toBe(Math.round(payment(566500 * 0.8, Number(row[1].replace("%", "")))));
});
test("refinancing after 24 payments uses the supplied $444,030 balance and $2,717 payment", () => {
  const r = 0.0721 / 12;
  const balance = 453200 * (1 + r) ** 24 - payment(453200, 7.21) * ((1 + r) ** 24 - 1) / r;
  const row = article.split("Refinance of the balance after 24 payments (")[1]?.split("\n")[0];
  if (!row) throw new Error("Missing refinance example");
  expect(row).toBe("$444,030), new 30-year term | 6.19% | $2,717 | -$362");
  expect(Math.round(balance)).toBe(444030);
  expect(Math.round(payment(balance, 6.19))).toBe(2717);
});

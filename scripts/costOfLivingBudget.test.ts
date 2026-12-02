import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const source = readFileSync("src/data/seoBlogPosts.ts", "utf8");
const start = source.indexOf('id: "cost-of-living-in-austin"');
const article = source.slice(start, source.indexOf('id: "austin-flood-zones-homebuyers"', start));
const number = (value: string) => Number(value.replace(/[$,]/g, ""));

test("mortgage examples use 20% down, 7.21%, and 360 payments", () => {
  const table = article.split("Market | Median price | Loan amount (80%) | Monthly principal and interest\n")[1]?.split(":::")[0];
  if (!table) throw new Error("Missing mortgage examples");
  const rows = table.trim().split("\n");
  expect(rows.length).toBe(6);
  for (const row of rows) {
    const [, price, loan, payment] = row.split(" | ");
    const principal = number(price) * 0.8;
    const rate = 0.0721 / 12;
    expect(number(loan)).toBe(Math.round(principal));
    expect(number(payment)).toBe(Math.round(principal * rate / (1 - (1 + rate) ** -360)));
  }
});

test("median-home tax examples include the supplied exemptions", () => {
  const price = 566778;
  const fullTax = price * (0.579948 + 0.9184 + 0.386210 + 0.132863 + 0.103643) / 100;
  const exemptTax = ((price - 140000) * 0.9184 + price * 0.8 * (0.579948 + 0.386210 + 0.132863) + price * 0.99 * 0.103643) / 100;
  expect(Math.round(fullTax)).toBe(12022);
  expect(Math.round(exemptTax)).toBe(9484);
  const table = article.split("Scenario | Taxable value assumed | Annual tax | Per month\n")[1]?.split(":::")[0];
  if (!table) throw new Error("Missing tax examples");
  const rows = table.trim().split("\n").map(row => row.split(" | "));
  expect(number(rows[0][2])).toBe(Math.round(fullTax));
  expect(number(rows[1][2])).toBe(Math.round(exemptTax));
});
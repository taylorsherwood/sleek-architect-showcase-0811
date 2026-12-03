import { expect, test } from "bun:test";
import { sellerProof } from "../src/config/sellerProof";
test("seller list to sale ratio is 98 percent", () => expect(sellerProof.listToSalePercent).toBe(98));
test("seller average days on market is 21", () => expect(sellerProof.averageDaysOnMarket).toBe(21));
test("seller career sales are 160 million", () => expect(sellerProof.careerSalesMillions).toBe(160));
test("seller transaction total is 200", () => expect(sellerProof.transactions).toBe(200));

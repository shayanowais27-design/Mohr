import { describe, expect, it } from "vitest";
import { computeTotals, round2 } from "../lib/calc";
import { amountInWords } from "../lib/format";

const base = {
  items: [
    { id: "a", description: "Logo", qty: 1, rate: 45000 },
    { id: "b", description: "Menu", qty: 4, rate: 3500 },
  ],
  discountType: "percent" as const,
  discountValue: 0,
  taxRate: 0,
  shipping: 0,
  amountPaid: 0,
  type: "invoice" as const,
};

describe("computeTotals", () => {
  it("adds line items", () => {
    expect(computeTotals(base).total).toBe(59000);
  });
  it("applies percent discount before tax", () => {
    const t = computeTotals({ ...base, discountValue: 10, taxRate: 18 });
    expect(t.discount).toBe(5900);
    expect(t.tax).toBe(9558);
    expect(t.total).toBe(62658);
  });
  it("never discounts more than the subtotal", () => {
    expect(computeTotals({ ...base, discountType: "flat", discountValue: 999999 }).total).toBe(0);
  });
  it("tracks advance payments", () => {
    expect(computeTotals({ ...base, amountPaid: 9000 }).balance).toBe(50000);
  });
  it("treats receipts as fully paid", () => {
    expect(computeTotals({ ...base, type: "receipt" }).balance).toBe(0);
  });
  it("rounds money safely", () => {
    expect(round2(1.005)).toBe(1.01);
  });
});

describe("amountInWords", () => {
  it("uses lakh and crore for rupees", () => {
    expect(amountInWords(120000, "PKR")).toBe("Rupees One Lakh Twenty Thousand Only");
    expect(amountInWords(25000000, "PKR")).toBe("Rupees Two Crore Fifty Lakh Only");
  });
  it("uses million for dollars and adds cents", () => {
    expect(amountInWords(1250000.5, "USD")).toBe("US Dollars One Million Two Hundred Fifty Thousand and Fifty Cents Only");
  });
  it("handles zero", () => {
    expect(amountInWords(0, "PKR")).toBe("Rupees Zero Only");
  });
});

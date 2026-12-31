import type { InvoiceDoc, LineItem, Totals } from "./types";

/** Round to 2 decimals without floating point surprises (1.005 -> 1.01). */
export function round2(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function num(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function lineAmount(item: Pick<LineItem, "qty" | "rate">): number {
  return round2(num(item.qty) * num(item.rate));
}

export function computeTotals(
  doc: Pick<InvoiceDoc, "items" | "discountType" | "discountValue" | "taxRate" | "shipping" | "amountPaid" | "type">,
): Totals {
  const subtotal = round2(doc.items.reduce((s, it) => s + lineAmount(it), 0));
  const rawDiscount =
    doc.discountType === "percent"
      ? (subtotal * Math.min(Math.max(num(doc.discountValue), 0), 100)) / 100
      : Math.max(num(doc.discountValue), 0);
  const discount = round2(Math.min(rawDiscount, subtotal));
  const taxable = round2(subtotal - discount);
  const tax = round2((taxable * Math.max(num(doc.taxRate), 0)) / 100);
  const shipping = round2(Math.max(num(doc.shipping), 0));
  const total = round2(taxable + tax + shipping);
  // A receipt records money already received, so it is paid in full by definition.
  const paid = doc.type === "receipt" ? total : round2(Math.max(num(doc.amountPaid), 0));
  const balance = round2(total - paid);
  return { subtotal, discount, taxable, tax, shipping, total, paid, balance };
}

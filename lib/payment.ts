import type { PaymentInfo } from "./types";

export function paymentLines(p: PaymentInfo): [string, string][] {
  const rows: [string, string][] = [];
  if (p.bankName) rows.push(["Bank", p.bankName]);
  if (p.accountTitle) rows.push(["Account title", p.accountTitle]);
  if (p.iban) rows.push(["IBAN", p.iban]);
  if (p.raast) rows.push(["Raast ID", p.raast]);
  if (p.wallet) rows.push(["JazzCash / Easypaisa", p.wallet]);
  if (p.payoneer) rows.push(["Payoneer", p.payoneer]);
  if (p.wise) rows.push(["Wise", p.wise]);
  if (p.paypal) rows.push(["PayPal", p.paypal]);
  return rows;
}

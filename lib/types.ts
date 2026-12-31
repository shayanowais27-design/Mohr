export type DocType = "invoice" | "tax-invoice" | "quotation" | "receipt";
export type TemplateId = "billbook" | "classic" | "minimal";
export type DocStatus = "draft" | "unpaid" | "paid";
export type DiscountType = "percent" | "flat";

export interface Party {
  name: string;
  email: string;
  phone: string;
  address: string;
  /** National Tax Number (or CNIC for unregistered buyers) */
  ntn: string;
  /** Sales Tax Registration Number */
  strn: string;
}

export interface LineItem {
  id: string;
  description: string;
  qty: number;
  rate: number;
}

export interface PaymentInfo {
  bankName: string;
  accountTitle: string;
  iban: string;
  raast: string;
  wallet: string;
  payoneer: string;
  wise: string;
  paypal: string;
}

export interface InvoiceDoc {
  id: string;
  type: DocType;
  number: string;
  issueDate: string; // yyyy-mm-dd
  dueDate: string; // yyyy-mm-dd or ""
  currency: string;
  from: Party;
  to: Party;
  items: LineItem[];
  discountType: DiscountType;
  discountValue: number;
  taxLabel: string;
  taxRate: number;
  shipping: number;
  amountPaid: number;
  notes: string;
  terms: string;
  payment: PaymentInfo;
  logo: string; // data URL or ""
  signature: string; // data URL or ""
  template: TemplateId;
  accent: string;
  status: DocStatus;
  createdAt: string;
  updatedAt: string;
}

/** What gets remembered between documents so the user never types it twice. */
export interface BusinessProfile {
  from: Party;
  payment: PaymentInfo;
  logo: string;
  signature: string;
  currency: string;
  template: TemplateId;
  accent: string;
  terms: string;
}

export interface Totals {
  subtotal: number;
  discount: number;
  taxable: number;
  tax: number;
  shipping: number;
  total: number;
  paid: number;
  balance: number;
}

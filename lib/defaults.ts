import type { BusinessProfile, DocType, InvoiceDoc, Party, PaymentInfo } from "./types";

export const DOC_TYPES: { id: DocType; label: string; title: string; prefix: string }[] = [
  { id: "invoice", label: "Invoice", title: "Invoice", prefix: "INV" },
  { id: "tax-invoice", label: "Sales tax invoice", title: "Tax Invoice", prefix: "STI" },
  { id: "quotation", label: "Quotation", title: "Quotation", prefix: "QT" },
  { id: "receipt", label: "Receipt", title: "Receipt", prefix: "RCT" },
];

export function docMeta(type: DocType) {
  return DOC_TYPES.find((d) => d.id === type) ?? DOC_TYPES[0];
}

export const ACCENTS = [
  { name: "Emerald", hex: "#0B6B4D" },
  { name: "Ballpoint blue", hex: "#1F3FBF" },
  { name: "Bill-book red", hex: "#C8203A" },
  { name: "Ink black", hex: "#1A1D24" },
  { name: "Saffron", hex: "#C26A00" },
  { name: "Plum", hex: "#6B2C91" },
];

export const emptyParty = (): Party => ({ name: "", email: "", phone: "", address: "", ntn: "", strn: "" });

export const emptyPayment = (): PaymentInfo => ({
  bankName: "",
  accountTitle: "",
  iban: "",
  raast: "",
  wallet: "",
  payoneer: "",
  wise: "",
  paypal: "",
});

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function defaultProfile(): BusinessProfile {
  return {
    from: emptyParty(),
    payment: emptyPayment(),
    logo: "",
    signature: "",
    currency: "PKR",
    template: "billbook",
    accent: ACCENTS[0].hex,
    terms: "",
  };
}

export function newDoc(type: DocType, number: string, profile: BusinessProfile): InvoiceDoc {
  const now = new Date().toISOString();
  return {
    id: uid(),
    type,
    number,
    issueDate: todayISO(),
    dueDate: type === "receipt" ? "" : todayISO(type === "quotation" ? 15 : 7),
    currency: profile.currency,
    from: { ...profile.from },
    to: emptyParty(),
    items: [{ id: uid(), description: "", qty: 1, rate: 0 }],
    discountType: "percent",
    discountValue: 0,
    taxLabel: type === "tax-invoice" ? "Sales tax" : "Tax",
    taxRate: type === "tax-invoice" ? 18 : 0,
    shipping: 0,
    amountPaid: 0,
    notes: "",
    terms: profile.terms,
    payment: { ...profile.payment },
    logo: profile.logo,
    signature: profile.signature,
    template: profile.template,
    accent: profile.accent,
    status: type === "receipt" ? "paid" : "draft",
    createdAt: now,
    updatedAt: now,
  };
}

/** A filled example so first-time visitors see what a finished bill looks like. */
export function sampleDoc(type: DocType = "invoice"): InvoiceDoc {
  const doc = newDoc(type, `${docMeta(type).prefix}-0001`, defaultProfile());
  doc.from = {
    name: "Ayesha Studio",
    email: "hello@ayesha.studio",
    phone: "+92 300 1234567",
    address: "Office 4, Block 13-B, Gulshan-e-Iqbal, Karachi",
    ntn: type === "tax-invoice" ? "1234567-8" : "",
    strn: type === "tax-invoice" ? "3277876123456" : "",
  };
  doc.to = {
    name: "Chai Point Pvt. Ltd.",
    email: "accounts@chaipoint.pk",
    phone: "",
    address: "MM Alam Road, Gulberg III, Lahore",
    ntn: type === "tax-invoice" ? "7654321-0" : "",
    strn: "",
  };
  doc.items = [
    { id: uid(), description: "Logo and brand identity", qty: 1, rate: 45000 },
    { id: uid(), description: "Menu card design (per page)", qty: 4, rate: 3500 },
    { id: uid(), description: "Instagram post templates", qty: 10, rate: 1200 },
  ];
  doc.payment = {
    ...emptyPayment(),
    bankName: "Meezan Bank",
    accountTitle: "Ayesha Studio",
    iban: "PK36MEZN0001234567890123",
    raast: "03001234567",
  };
  doc.notes = "Thank you for working with us.";
  doc.terms = "50% advance, balance on delivery.";
  return doc;
}

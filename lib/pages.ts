import type { DocType } from "./types";

export interface Faq {
  q: string;
  a: string;
}

export interface LandingPage {
  slug: string; // "" for home
  docType: DocType;
  /** <title>, keep under ~60 characters */
  title: string;
  /** meta description, keep under ~155 characters */
  description: string;
  h1: string;
  /** One-paragraph direct answer shown under the H1 (answer-first for search and AI overviews). */
  lede: string;
  sections: { heading: string; body: string[] }[];
  steps?: string[];
  faqs: Faq[];
  keywords: string[];
}

const commonFaqs: Faq[] = [
  {
    q: "Is Mohr really free?",
    a: "Yes. Every feature is free with no invoice limit, no watermark on the PDF and no account to create. There is no paid plan hiding the download button.",
  },
  {
    q: "Where is my data stored?",
    a: "Only in your own browser, using local storage. Invoices, client details and your logo never reach a server, so nobody else can read them. Use Backup on the My documents page to keep a copy or move to another device.",
  },
  {
    q: "Does it work on mobile?",
    a: "Yes. The editor and the PDF download work on Android and iPhone browsers, and you can send the finished PDF straight to WhatsApp.",
  },
];

export const HOME: LandingPage = {
  slug: "",
  docType: "invoice",
  title: "Free Invoice Generator Pakistan — PDF, No Sign-up | Mohr",
  description:
    "Create invoices, quotations and receipts in PKR or USD and download a clean PDF. Free, no sign-up, no watermark. Built for Pakistani freelancers and shops.",
  h1: "Make a professional invoice in a minute",
  lede: "Mohr is a free online invoice generator for Pakistan. Fill in your details, add items and download the PDF in rupees or dollars. There is no sign-up, no watermark and no limit, and everything stays in your browser.",
  steps: [
    "Pick a document: invoice, sales tax invoice, quotation or receipt.",
    "Add your business, your client and the items with quantity and rate.",
    "Set discount, tax and how you want to be paid: bank IBAN, Raast, JazzCash, Easypaisa or Payoneer.",
    "Download the PDF or share it on WhatsApp. It is saved on this device for next time.",
  ],
  sections: [
    {
      heading: "Why another invoice maker?",
      body: [
        "Most free invoice tools are free until the moment you press download. Then you meet a watermark, a monthly limit or a sign-up wall. People complain about exactly this in reviews of the big invoice apps.",
        "Mohr keeps the whole thing free on purpose. It runs entirely in your browser, so there are no servers to pay for and nothing to upsell.",
      ],
    },
    {
      heading: "Made for how Pakistan gets paid",
      body: [
        "Add your IBAN, Raast ID, JazzCash or Easypaisa number, Payoneer or Wise email. Totals can be shown in PKR with the amount written in words using lakh and crore, the way clients and accountants expect.",
        "Registered businesses can switch to a sales tax invoice that shows NTN and STRN for both parties and prints the tax separately.",
      ],
    },
  ],
  faqs: [
    {
      q: "How do I make an invoice online for free in Pakistan?",
      a: "Open Mohr, enter your name and your client's name, add each item with quantity and rate, then press Download PDF. The total, tax and amount in words are worked out for you. No account is needed.",
    },
    ...commonFaqs,
    {
      q: "Can I make invoices in US dollars?",
      a: "Yes. Choose USD, GBP, EUR, AED, SAR, CAD or AUD from the currency list. This is handy for freelancers billing foreign clients and getting paid through Payoneer or Wise.",
    },
  ],
  keywords: ["invoice generator pakistan", "free invoice maker", "online bill maker", "invoice pdf"],
};

export const LANDINGS: LandingPage[] = [
  {
    slug: "invoice-generator-pakistan",
    docType: "invoice",
    title: "Invoice Generator Pakistan — Free PKR Invoice PDF | Mohr",
    description:
      "Free invoice generator for Pakistan. PKR amounts with words in lakh and crore, IBAN and Raast payment details, NTN fields. Download PDF, no sign-up.",
    h1: "Invoice generator for Pakistan",
    lede: "Create a rupee invoice with your IBAN, Raast ID and NTN, and download it as a PDF. The total is also written in words, for example “Rupees One Lakh Twenty Thousand Only”. Free, no sign-up, no watermark.",
    steps: HOME.steps,
    sections: [
      {
        heading: "What a Pakistani invoice should include",
        body: [
          "A serial invoice number, the date, your name and address, the client's name and address, a list of items with quantity and rate, the total, and how to pay you. If you are registered for tax, add your NTN.",
          "Mohr numbers invoices for you (INV-0001, INV-0002 and so on) and remembers your business details so the next invoice takes seconds.",
        ],
      },
      {
        heading: "Getting paid locally",
        body: [
          "Put the exact account title and 24-character IBAN on the invoice so the client can transfer without asking. If you use Raast, add your Raast ID (often your mobile number) for an instant transfer.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is an NTN required on an invoice?",
        a: "Not for every invoice. Individuals and small sellers who are not tax registered often issue simple invoices without one. If you are registered, adding your NTN looks more professional, and registered sales tax payers must issue a sales tax invoice instead.",
      },
      ...commonFaqs,
    ],
    keywords: ["invoice generator pakistan", "invoice format pakistan", "pkr invoice"],
  },
  {
    slug: "sales-tax-invoice-pakistan",
    docType: "tax-invoice",
    title: "Sales Tax Invoice Format Pakistan — Free Maker | Mohr",
    description:
      "Make a sales tax invoice with NTN, STRN, value excluding tax, sales tax and total. Free sales tax invoice format for Pakistan, PDF download.",
    h1: "Sales tax invoice format for Pakistan",
    lede: "Choose Sales tax invoice and Mohr prints the details Section 23 of the Sales Tax Act, 1990 asks for: a serial number, supplier and buyer names, addresses and registration numbers, the value before tax, the sales tax and the total.",
    steps: [
      "Select Sales tax invoice.",
      "Enter your NTN and STRN, then the buyer's NTN and STRN (or CNIC for an unregistered buyer).",
      "Add items. The default rate is 18%; change it if a different rate applies to your goods or service.",
      "Download the PDF and keep a copy for your records.",
    ],
    sections: [
      {
        heading: "What the format shows",
        body: [
          "The heading reads Tax Invoice. Each line shows the description, quantity and value. Under the items, the invoice shows the value excluding tax, the sales tax amount and rate, and the value including tax.",
          "Services are taxed by the provinces (for example SRB in Sindh and PRA in Punjab) at their own rates, so the tax label and rate are editable.",
        ],
      },
      {
        heading: "One honest limit",
        body: [
          "Mohr makes the document. It does not file anything with FBR or connect to FBR's digital invoicing system. If FBR requires your business to issue invoices through an integrated system, use that system and treat this as a template.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is the difference between NTN and STRN?",
        a: "NTN is your income tax number. STRN is your sales tax registration number, which you get after registering for sales tax. A sales tax invoice should show the supplier's registration number and the buyer's registration number, or the buyer's NTN or CNIC if they are not registered.",
      },
      {
        q: "What is the sales tax rate in Pakistan?",
        a: "The standard federal sales tax rate on goods has been 18%, but reduced and special rates exist and provincial rates apply to services. Check the rate that applies to you with your tax advisor; Mohr lets you set any rate.",
      },
      ...commonFaqs,
    ],
    keywords: ["sales tax invoice format pakistan", "tax invoice pakistan", "strn invoice"],
  },
  {
    slug: "quotation-generator",
    docType: "quotation",
    title: "Quotation Generator — Free Quotation Format PDF | Mohr",
    description:
      "Create a professional quotation (estimate) with items, validity date and terms. Free quotation maker, PKR or USD, PDF download, no sign-up.",
    h1: "Quotation generator",
    lede: "Send a clean price quotation before the work starts. Add items, a valid-until date and your terms, then download the PDF. When the client says yes, turn the same quotation into an invoice with one click.",
    steps: [
      "Select Quotation.",
      "Add the client and the items you are quoting for.",
      "Set the valid-until date and terms such as advance payment.",
      "Download the PDF. Later, open it from My documents and press Convert to invoice.",
    ],
    sections: [
      {
        heading: "Quotation or invoice?",
        body: [
          "A quotation is an offer: this is what the work will cost if you agree. An invoice is a request for payment after you agree or deliver. Many disputes start because the price was never written down, so send a quotation first for any bigger job.",
        ],
      },
    ],
    faqs: [
      {
        q: "How long should a quotation be valid?",
        a: "Commonly 7 to 30 days. Prices for materials and exchange rates change, so a validity date protects you. Mohr sets 15 days by default and you can change it.",
      },
      ...commonFaqs,
    ],
    keywords: ["quotation generator", "quotation format", "estimate maker"],
  },
  {
    slug: "receipt-generator",
    docType: "receipt",
    title: "Receipt Generator — Free Payment Receipt PDF | Mohr",
    description:
      "Make a payment receipt in seconds: received from, amount in words, payment method and signature. Free receipt maker, PDF download, no sign-up.",
    h1: "Receipt generator",
    lede: "Give your customer proof that you received their money. A Mohr receipt shows who paid, what for, the amount in figures and words, and your signature, and it is always marked paid.",
    sections: [
      {
        heading: "When to give a receipt",
        body: [
          "Rent, tuition fees, advance payments, cash sales and any payment where the customer needs proof. Add your signature image once and it appears on every receipt.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is the difference between an invoice and a receipt?",
        a: "An invoice asks for payment. A receipt confirms that payment was received. You can send an invoice first and a receipt after the money arrives.",
      },
      ...commonFaqs,
    ],
    keywords: ["receipt generator", "payment receipt", "rent receipt", "cash receipt"],
  },
  {
    slug: "freelancer-invoice",
    docType: "invoice",
    title: "Freelancer Invoice Template — USD, Payoneer, Wise | Mohr",
    description:
      "Invoice template for freelancers billing foreign clients in USD, GBP or EUR. Add Payoneer, Wise or bank details. Free PDF, no watermark, no sign-up.",
    h1: "Invoice template for freelancers",
    lede: "Billing a client abroad? Pick USD, GBP or EUR, add your Payoneer, Wise or bank details and download a clean PDF that looks like it came from an agency, not a free tool.",
    sections: [
      {
        heading: "What foreign clients look for",
        body: [
          "A clear invoice number and date, your full name or studio name, a short description of the work or the hours, the currency, a due date and exactly how to pay. Missing payment details is the most common reason invoices are paid late.",
          "For work found on Upwork or Fiverr, the platform handles billing. Use your own invoice for direct clients.",
        ],
      },
    ],
    faqs: [
      {
        q: "Which payment details should a Pakistani freelancer add?",
        a: "Whatever your client can use easily: a Payoneer or Wise email for receiving dollars, or your bank's IBAN with the bank name. Add one or two options, not five.",
      },
      ...commonFaqs,
    ],
    keywords: ["freelancer invoice template", "usd invoice", "payoneer invoice"],
  },
];

export function findLanding(slug: string): LandingPage | undefined {
  return LANDINGS.find((p) => p.slug === slug);
}

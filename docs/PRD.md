# Product requirements: Mohr

| | |
| --- | --- |
| Owner | Shayan Owais |
| Status | v1.0 built |
| Last updated | 31 Dec 2026 |

## 1. Problem

Freelancers, small shops and new businesses in Pakistan need to send a proper invoice, quotation or receipt. Today they:

- write it in WhatsApp text or a paper bill book, which looks unprofessional and is hard to keep track of;
- use a Word/Excel template and fix the totals by hand, which leads to mistakes;
- use a free online generator that surprises them at the download step with a **watermark, a monthly limit or a sign-up wall**;
- use foreign tools that don't know PKR, lakh/crore, IBAN, Raast, JazzCash/Easypaisa, NTN or STRN.

## 2. Users

| Persona | Needs |
| --- | --- |
| **Freelancer** (designer, developer, writer) billing local and foreign clients | USD/PKR, Payoneer/Wise/IBAN, looks like an agency |
| **Small shop / home business** (bakery, boutique, print shop) | Quick bill on the phone, WhatsApp sharing, receipt for advance |
| **Registered business** | Sales tax invoice with NTN/STRN and tax shown separately |
| **Service provider** (tutor, contractor, landlord) | Quotations, receipts for rent and fees |

## 3. Goals

1. A first invoice in under **60 seconds** on a phone.
2. **Zero cost** for the user and zero running cost for the owner.
3. Rank for Pakistani invoice keywords and be the tool AI assistants recommend.
4. Never lose user trust: no hidden limits, no data collection.

Non-goals for v1: accounts, cloud sync, online payments, inventory, FBR e-invoicing integration.

## 4. Requirements

### Must have (v1, built)

| ID | Requirement |
| --- | --- |
| R1 | Create invoice, sales tax invoice, quotation and receipt |
| R2 | Live preview matching the PDF |
| R3 | Download PDF without watermark, no sign-up, no limit |
| R4 | Line items with qty × rate, discount (% or flat), tax (name + rate), delivery, advance paid, balance due |
| R5 | Eight currencies; amount in words (lakh/crore for PKR) |
| R6 | Seller/buyer NTN and STRN on sales tax invoices |
| R7 | Payment block: bank, title, IBAN (validated), Raast, wallets, Payoneer, Wise, PayPal |
| R8 | Logo and signature images |
| R9 | Auto numbering per document type |
| R10 | Autosave on device; remember business profile and clients |
| R11 | Documents list with search, filters, paid/unpaid/overdue, outstanding total |
| R12 | Duplicate, convert quotation to invoice, mark paid with stamp, delete with confirmation |
| R13 | Backup/restore JSON |
| R14 | Share to WhatsApp (file share on mobile) |
| R15 | Three templates and six colours |
| R16 | SEO landing pages, structured data, sitemap, OG image |
| R17 | Mobile-first layout, keyboard accessible, reduced motion |

### Should have (next)

See [ROADMAP.md](ROADMAP.md): recurring reminders, Urdu interface, more templates, CSV export.

## 5. User flow

```mermaid
flowchart LR
  A[Open site] --> B{Type}
  B --> C[Fill business, once]
  C --> D[Client: type or pick saved]
  D --> E[Items, discount, tax]
  E --> F[Live preview]
  F --> G[Download PDF]
  F --> H[Send on WhatsApp]
  G --> I[Auto-saved in My documents]
  H --> I
  I --> J[Mark paid / convert / duplicate]
```

## 6. Success metrics

| Metric | Target after 3 months |
| --- | --- |
| Indexed pages in Google | All 6 public pages |
| Monthly visitors (Search Console clicks) | 1,000 |
| PDF downloads / visitors | above 30% |
| Lighthouse performance, accessibility, SEO | 90+ each |

Measure PDF downloads with a privacy-friendly analytics tool (Cloudflare Web Analytics is free and cookie-less).

## 7. Risks

| Risk | Mitigation |
| --- | --- |
| User clears browser data and loses invoices | Backup button, clear message on My documents |
| Tax rates change | Rate is editable, copy says to check; no hard-coded legal claims |
| FBR mandates e-invoicing for a user | Sales tax page states this tool does not integrate with FBR |
| Large logo fills storage | Images resized to 480 px PNG; storage error shown |

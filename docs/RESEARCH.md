# Research: competitors, complaints, keywords

Collected December 2026.

## Competitors

| Tool | Good | What users complain about | How Mohr answers |
| --- | --- | --- | --- |
| Invoice Home | Many templates | Free plan puts a watermark on invoices and caps usage; reviewers on Capterra and Trustpilot call the free tier bait | No watermark, no cap |
| invoice-template.com and similar | Quick | Reviews mention a "free" trial turning into a charge | Nothing to pay, no card asked |
| Invoice-Generator.com | No sign-up, simple, history | Recent complaints about pop-ups and ads | No ads, no pop-ups |
| TryFreeInvoice, Invoice to PDF | No sign-up, client-side | Generic, not Pakistan-aware | PKR words, IBAN/Raast, NTN/STRN |
| Refrens | Has a Pakistan invoice page with NTN/STRN/PKR | Pushes account creation for full use | Everything works without an account |
| Raseed and other billing apps | Full accounting | Paid tiers with small limits on lower plans; some reviews report bugs and slow support | Does one job well, free |
| Excel/Word templates | Familiar | Manual totals, mistakes, ugly on phone | Automatic maths, mobile UI |

## Patterns in bad reviews

1. Watermark or download wall after the user has typed everything.
2. Monthly invoice limits on "free" plans.
3. Forced sign-up.
4. Ads, pop-ups, slow pages.
5. No local currency/tax fields.
6. Losing data, no export.

Each point maps to a v1 requirement in the [PRD](PRD.md).

## Pakistan specifics

- Sales Tax Act, 1990, Section 23: a registered person issues a serially numbered tax invoice with supplier and recipient names, addresses and registration numbers (or the buyer's NTN/CNIC when unregistered), description and quantity, value excluding tax, tax amount and value including tax. In Urdu or English.
- Standard federal sales tax on goods is 18%; services are taxed by provinces (SRB, PRA, KPRA, BRA) at their own rates. The app keeps rate and label editable.
- Freelancers commonly receive money through Payoneer, Wise and bank transfer; PayPal is limited in Pakistan. Locally, Raast, JazzCash and Easypaisa are common.
- Amounts in words are expected in lakh/crore.

## Keyword targets

| Page | Primary keyword | Secondary |
| --- | --- | --- |
| `/` | free invoice generator pakistan | online bill maker, invoice maker no sign up |
| `/invoice-generator-pakistan/` | invoice generator pakistan | invoice format pakistan, pkr invoice |
| `/sales-tax-invoice-pakistan/` | sales tax invoice format pakistan | tax invoice pakistan, strn invoice |
| `/quotation-generator/` | quotation generator | quotation format, estimate maker |
| `/receipt-generator/` | receipt generator | payment receipt, rent receipt |
| `/freelancer-invoice/` | freelancer invoice template | usd invoice, payoneer invoice |

Roman Urdu searches such as "bill banane wala app" can be targeted later with an Urdu/Roman Urdu page (see roadmap).

## Name check

First name "BillBanao" was dropped: many products already use that phrase. Also rejected: "Parchi" (a student-deals app in Pakistan and a Shopify invoice app called Parchio) and "Rokra" (a MyRokra app exists).

Chosen: **"Mohr"** (Urdu: مہر, "seal / stamp"). No invoice or billing product with this name turned up in search; Google results for the word are about unrelated things (Mohr's circle in engineering, the surname). Short, local, tied to bills (a bill is stamped), and easy to say in a WhatsApp voice note.

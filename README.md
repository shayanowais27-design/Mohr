# Mohr · مہر

**Free invoice, quotation and receipt generator for Pakistan.** No sign-up, no watermark, no limit. Everything stays in the browser.

![Mohr editor](docs/screenshot-desktop.png)

## What it does

- Four documents: **invoice**, **sales tax invoice** (NTN/STRN, value excl./incl. tax), **quotation** and **receipt**
- Live A4 preview while you type, three templates (Bill book, Classic, Minimal) and six ink colours
- **PDF download** generated in the browser, no server, no watermark
- **Send on WhatsApp**: shares the PDF file on phones, falls back to download + wa.me link on desktop
- PKR, USD, GBP, EUR, AED, SAR, CAD, AUD. **Amount in words** with lakh/crore for rupees
- Payment details made for Pakistan: IBAN (with format check), Raast ID, JazzCash/Easypaisa, Payoneer, Wise, PayPal
- Discount (% or flat), tax with editable name and rate, delivery charges, advance paid, balance due
- Logo and signature upload (auto-resized)
- Auto numbering per type (INV-0001, QT-0001 …), remembered business profile and saved clients
- **My documents**: search, filter, paid/unpaid/overdue, money still to collect, duplicate, convert quotation to invoice, delete
- Backup and restore as a JSON file
- SEO landing pages with FAQ, HowTo and WebApplication structured data, sitemap, robots, Open Graph image
- Responsive with a mobile action bar, keyboard focus states, reduced-motion support

## Tech

| Part | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router, static export) | Pre-rendered HTML for SEO, deploys as plain files |
| Styling | Tailwind CSS 4 | Design tokens in `app/globals.css` |
| PDF | @react-pdf/renderer | Real vector PDF made on the device |
| Storage | localStorage | No backend, no database cost, private by default |
| Fonts | Bricolage Grotesque, Instrument Sans, Noto Nastaliq Urdu | Self-hosted via Fontsource |
| Tests | Vitest | Money maths and amount-in-words |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests
npm run build      # static site in ./out
```

## Deploy for free

See [docs/DEPLOY.md](docs/DEPLOY.md). Short version: push to GitHub, connect the repo to **Cloudflare Pages**, build command `npm run build`, output folder `out`. You get `https://mohr.pages.dev` at zero cost.

## Project documents

| Document | What is inside |
| --- | --- |
| [PRD](docs/PRD.md) | Problem, users, goals, requirements, success metrics |
| [Research](docs/RESEARCH.md) | Competitors, what users complain about, keywords |
| [Architecture](docs/ARCHITECTURE.md) | Folders, data flow, key decisions |
| [Data model / ERD](docs/DATA-MODEL.md) | Entities, fields, storage keys |
| [Design](docs/DESIGN.md) | Visual direction, tokens, components |
| [SEO and GEO](docs/SEO-GEO.md) | Keywords, pages, structured data, launch checklist |
| [Deploy](docs/DEPLOY.md) | Free hosting, domain, Search Console |
| [Roadmap](docs/ROADMAP.md) | What comes next |

## Project structure

```
app/                 routes: home, [slug] landing pages, documents, about, privacy, sitemap, robots, manifest
components/          Editor, InvoicePreview, pdf/InvoicePDF, DocumentsList, LandingView …
lib/                 types, calc, format (money, words), storage, defaults, SEO page content
public/              fonts for the PDF, icons, og.png
tests/               vitest
docs/                PRD, research, architecture, ERD, design, SEO, deploy, roadmap
```

## License

MIT © Shayan Owais

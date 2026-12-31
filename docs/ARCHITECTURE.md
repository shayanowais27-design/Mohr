# Architecture

```mermaid
flowchart TB
  subgraph Build["Build time (next build)"]
    P[lib/pages.ts content] --> H[Static HTML for each page<br/>+ metadata + JSON-LD]
    H --> OUT[(out/ folder)]
  end
  subgraph Browser
    OUT --> UI[Editor client component]
    UI <--> LS[(localStorage)]
    UI --> PRE[InvoicePreview HTML]
    UI -- lazy import --> PDF["@react-pdf/renderer → PDF blob"]
    PDF --> DL[Download / Web Share / WhatsApp]
  end
  OUT --> CDN[Cloudflare Pages CDN]
```

## Key decisions

| Decision | Reason |
| --- | --- |
| **Static export** (`output: "export"`) | Free hosting anywhere, fast, every page is real HTML for search engines |
| **No backend** | No running cost, no data breach risk, no sign-up |
| **PDF in the browser** | Privacy; the PDF library is lazy-loaded only when the user downloads, so first load stays light |
| **Separate HTML preview and PDF layout** | HTML preview updates instantly while typing; PDF uses vector text. Both read from the same `InvoiceDoc` and `computeTotals`, so numbers always match |
| **Fonts shipped as TTF in `public/fonts`** | The PDF engine needs TTF; the site uses woff2 from Fontsource |
| **Landing pages from one data file** | `lib/pages.ts` holds titles, copy, steps and FAQs; adding a new SEO page is one object |

## Folders

| Path | Role |
| --- | --- |
| `app/layout.tsx` | Fonts, global metadata, header/footer, toast host |
| `app/page.tsx`, `app/[slug]/page.tsx` | Home and SEO landing pages (statically generated) |
| `app/documents/page.tsx` | Saved documents (noindex) |
| `app/sitemap.ts`, `robots.ts`, `manifest.ts` | Generated at build |
| `components/Editor.tsx` | Form, autosave, actions (PDF, WhatsApp, paid, convert) |
| `components/InvoicePreview.tsx` | A4 preview, three templates, scale-to-fit |
| `components/pdf/InvoicePDF.tsx` | PDF document |
| `components/DocumentsList.tsx` | List, filters, backup/restore |
| `components/LandingView.tsx` | Hero + editor + article + FAQ + structured data |
| `lib/calc.ts` | Totals (unit tested) |
| `lib/format.ts` | Money, dates, amount in words (unit tested) |
| `lib/storage.ts` | All localStorage access in one place |

## Changing the site URL

Set `NEXT_PUBLIC_SITE_URL` in the hosting dashboard (or edit `lib/site.ts`). It feeds canonical tags, sitemap and structured data.

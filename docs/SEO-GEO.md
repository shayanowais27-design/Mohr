# SEO and GEO plan

GEO (generative engine optimisation) means showing up in AI answers such as Google AI Overviews, ChatGPT search and Perplexity. Google's own guidance (2026) says the same fundamentals apply: helpful, original content, crawlable pages and structured data where it fits. There is no separate trick, and files like `llms.txt` are not needed. So the plan is good SEO done properly.

## What is already built in

| Item | Where |
| --- | --- |
| One page per search intent, each with unique title, description, H1, copy, steps and FAQs | `lib/pages.ts` |
| Answer-first paragraph under every H1 (what AI answers quote) | `lede` field |
| Real tool on every page, not just text | `LandingView` renders the editor |
| JSON-LD: WebApplication (free offer), WebPage, HowTo, FAQPage, BreadcrumbList | `components/LandingView.tsx` |
| Canonical URLs, Open Graph and Twitter cards, 1200×630 image | page metadata, `public/og.png` |
| `sitemap.xml`, `robots.txt` (all crawlers allowed, AI crawlers included) | `app/sitemap.ts`, `app/robots.ts` |
| Static HTML, small JS until the PDF is requested, self-hosted fonts | Next.js static export |
| Internal links between all tool pages (footer + "Other free tools") | `SiteFooter`, `LandingView` |
| `My documents` is `noindex` | `app/documents/page.tsx` |

## Launch checklist

1. Deploy (see [DEPLOY.md](DEPLOY.md)) and set `NEXT_PUBLIC_SITE_URL`.
2. Add the site to **Google Search Console** (URL-prefix property, verify with the HTML tag or file). Submit `sitemap.xml`.
3. Add to **Bing Webmaster Tools** (import from Search Console). Bing powers several AI assistants' search.
4. Test a page in Google's **Rich Results Test**.
5. Run **Lighthouse**; aim for 90+.
6. Turn on **Cloudflare Web Analytics** (free, no cookie banner needed).

## Getting the first visitors (free)

- Share in Pakistani freelancer groups on Facebook and LinkedIn with a short screen recording.
- Post a "how I built it" story on LinkedIn (dev audience) and a "free tool for shopkeepers" post in local business groups.
- Answer questions on Quora/Reddit ("how to make an invoice in Pakistan") with a genuine answer and the link.
- Ask a few friends to use it for real and give feedback; real usage beats any trick.
- List on directories that accept free tools (Product Hunt, AlternativeTo as an alternative to Invoice Home/Invoice-Generator.com).

## Content to add next (one page each, ~600 words, with the tool on top)

- Roman Urdu / Urdu page: "Bill banane ka tareeqa" / "بل کیسے بنائیں"
- Rent receipt Pakistan
- Proforma invoice
- Invoice vs receipt vs quotation (explainer)
- Delivery challan

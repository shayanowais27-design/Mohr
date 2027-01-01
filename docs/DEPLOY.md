# Deploy for free

`npm run build` makes a plain static folder (`out/`). Cloudflare serves it for free.

## Vercel (live host)

Chosen because Cloudflare's `workers.dev` loaded unreliably from Pakistan (retries, missing CSS/JS).

1. vercel.com → Continue with GitHub → Add New → Project → Import `mohr` → Deploy. No settings to change.
2. Project → Settings → Domains → Add `mohr-invoice.vercel.app` → set it as the main domain, and redirect the auto-made one (e.g. `mohr-sage.vercel.app`) to it.
3. Settings → Environment Variables → `NEXT_PUBLIC_SITE_URL` = `https://mohr-invoice.vercel.app` → Deployments → Redeploy.

Every push to `main` redeploys automatically. The Hobby plan is for non-commercial use; Mohr is a free tool. If it starts earning, move to Netlify or a paid plan.

## Cloudflare Workers (kept as a backup)

`wrangler.jsonc` still lets Cloudflare serve the `out` folder (Create application → From Git repository, build command `npm run build`).

## Alternatives

| Host | Notes |
| --- | --- |
| Cloudflare Pages (direct upload) | `npm run build`, then drag the `out` folder into Workers & Pages → Create application → Upload your static files |
| GitHub Pages | Free. Needs a workflow that publishes `out/`. If the site lives at `username.github.io/mohr`, add `basePath: "/mohr"` in `next.config.mjs` |
| Netlify | Build `npm run build`, publish `out` |

## Does the host affect views?

No. Visitors come from Google, AI answers and shared links. A free subdomain can rank. A custom domain helps trust later; add it under the Worker's **Settings → Domains & Routes** and update `NEXT_PUBLIC_SITE_URL`.

## Visitor analytics

Cloudflare dashboard → **Web Analytics → Add a site** → enter the site address → copy the `token` value from the snippet → add the build variable `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` with that value → redeploy. Free, no cookies.

Google Search Console verification works the same way: build variable `NEXT_PUBLIC_GOOGLE_VERIFICATION` = the `content` value of Google's HTML tag.

After deploy, follow the launch checklist in [SEO-GEO.md](SEO-GEO.md).

## Usage analytics (what people actually do)

Cloudflare Web Analytics counts visits. To count actions (PDF downloads, shares, examples filled, invoices marked paid, quotations converted, backups), create a free Google Analytics 4 property, copy its Measurement ID (`G-XXXXXXX`) and add the build variable `NEXT_PUBLIC_GA_ID`, then redeploy. Events appear in GA4 → Reports → Engagement → Events. Only the action name and document type are sent, never invoice content.

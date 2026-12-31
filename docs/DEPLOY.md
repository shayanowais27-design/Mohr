# Deploy for free

The build output is a plain static folder (`out/`). Any static host works.

## Recommended: Cloudflare Pages (free, commercial use allowed, unlimited bandwidth)

1. Push this project to a GitHub repository.
2. Go to **dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Settings:
   - Framework preset: **Next.js (Static HTML Export)** or None
   - Build command: `npm run build`
   - Build output directory: `out`
   - Environment variable: `NEXT_PUBLIC_SITE_URL` = `https://<your-project>.pages.dev`
   - Environment variable: `NODE_VERSION` = `22`
4. Deploy. Every push to `main` redeploys automatically.

Project name `mohr` gives `https://mohr.pages.dev` (if the name is free).

## Alternatives

| Host | Notes |
| --- | --- |
| GitHub Pages | Free. Needs a workflow that runs `npm run build` and publishes `out/`. If the site lives at `username.github.io/mohr`, add `basePath: "/mohr"` in `next.config.mjs` |
| Netlify | Free tier; build `npm run build`, publish `out` |
| Vercel Hobby | Easiest for Next.js, but the Hobby plan is for non-commercial use |

## Does the host affect views?

No. Visitors come from Google, AI answers and shared links, not from the host. A free `.pages.dev` subdomain can rank. A custom domain (for example `mohr.pk` or `.com`) helps trust and memorability later; when you buy one, add it in Cloudflare Pages → Custom domains and update `NEXT_PUBLIC_SITE_URL`.

## After deploy

Follow the launch checklist in [SEO-GEO.md](SEO-GEO.md).

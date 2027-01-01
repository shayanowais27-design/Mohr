# Growth notes

Tips collected from reels Shayan saved (January 2027), and what each one means for Mohr. Only real users, real reviews and real numbers: nothing fake.

## 1. Test the site like a customer (SXO)

Source: @mariyaseo.ai, "SXO: Search Experience Optimization".
SEO, AEO and GEO bring people to the site; SXO decides whether they stay or press Back in 3 seconds. Owners test on a laptop, but most visitors come on phones.

Two-minute check, on a phone, mobile data, incognito:
- [ ] The page opens in about 3 seconds
- [ ] The WhatsApp button works in one tap
- [ ] No pop-up covers the screen (Mohr has none; keep it that way)

## 2. Scan the design for usability issues

Source: @khushigrewall, Floto Chrome extension.
AI-built sites often have inconsistent buttons, spacing and mobile layout, which hurts usability and SEO. Floto scans a page, highlights each issue and gives a prompt to fix it.

- [ ] Run Floto on the live site (home, a landing page, My documents)
- [ ] Aim for 2 to 3 button styles (primary, secondary, ghost) and consistent corner radii
- [ ] Fix anything marked Major first

## 3. Getting mentioned by ChatGPT and Google AI Overviews

Source: @seoing__hamza, "ChatGPT and Gemini ranking trick".
Two methods that worked for them:
1. Guest posts on trusted sites with good AI visibility and few outgoing links.
2. Real user reviews (e.g. Google Business Profile), shown on the site with review schema, collected continuously, with the site kept updated.

For Mohr:
- [ ] Ask 5 to 10 real users for a review; list Mohr on Product Hunt and AlternativeTo so reviews live there
- [ ] Write guest posts for Pakistani freelancer and small-business blogs ("How to make an invoice in Pakistan")
- [ ] Only show reviews on the site once they are real; never write them ourselves

## 4. Google Discover traffic

Source: @mariyaseo.ai, "Google Discover blueprint".
Discover pushes articles to phone home screens without the user searching.
1. A clean featured image at least 1200 px wide, plus `max-image-preview:large` (added in `app/layout.tsx`; `og.png` is 1200×630).
2. Specific, curiosity-led headlines instead of plain keyword titles.
3. Fresh topics: check Google Trends rising searches and publish a helpful piece quickly.

For Mohr (needs a blog section, see roadmap):
- [ ] Add `/blog` with short, useful posts: FBR tax changes, freelancer payment rules, invoice mistakes
- [ ] Each post: its own 1200 px image, a specific headline, and the invoice tool linked at the top

## 5. Find the questions people search

Source: @vikasbuildsapp, Search Console regex trick.
Search Console → Performance → Add filter → Query → Custom (regex). A question regex shows the exact questions that bring people to the site, so new content can answer them.

Regex to paste (English and Roman Urdu question words):

```
^(who|what|where|when|why|how|which|is|are|can|does|do|should|kya|kaise|kaisay|kyun|kahan|kitna)\b
```

- [ ] Run it once Search Console has 2 to 4 weeks of data
- [ ] Turn the top questions into FAQ entries (`lib/pages.ts`) or blog posts

## Order of work

1. Host on Vercel so it loads reliably in Pakistan
2. Phone check (section 1) and Floto scan (section 2), fix issues
3. Search Console and Bing, submit sitemap
4. Real users, reviews, listings, guest posts (section 3)
5. Blog for Discover (section 4)
6. Question regex and new FAQs (section 5), repeat monthly

import Link from "next/link";
import { Editor } from "./Editor";
import { JsonLd } from "./JsonLd";
import { LANDINGS, type LandingPage } from "@/lib/pages";
import { SITE, SITE_URL } from "@/lib/site";

export function LandingView({ page }: { page: LandingPage }) {
  const url = `${SITE_URL}/${page.slug ? page.slug + "/" : ""}`;
  const related = LANDINGS.filter((p) => p.slug !== page.slug).slice(0, 4);

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: SITE.name,
        alternateName: SITE.urdu,
        url: `${SITE_URL}/`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any (web browser)",
        browserRequirements: "Requires JavaScript",
        inLanguage: "en",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
        featureList: [
          "Invoice, sales tax invoice, quotation and receipt",
          "PDF download without watermark",
          "PKR, USD, GBP, EUR, AED, SAR, CAD and AUD",
          "Amount in words with lakh and crore",
          "IBAN, Raast, JazzCash, Easypaisa, Payoneer and Wise payment details",
          "Works offline in the browser, no sign-up",
        ],
        creator: { "@type": "Person", name: SITE.author },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: page.title,
        description: page.description,
        isPartOf: { "@type": "WebSite", name: SITE.name, url: `${SITE_URL}/` },
        about: { "@id": `${SITE_URL}/#app` },
      },
      ...(page.steps
        ? [
            {
              "@type": "HowTo",
              name: page.h1,
              step: page.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
            },
          ]
        : []),
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      ...(page.slug
        ? [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: page.h1, item: url },
              ],
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <JsonLd data={graph} />
      <section className="mx-auto max-w-[1320px] px-4 pb-7 pt-10 sm:px-6 sm:pt-14">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <h1 className="max-w-[18ch] font-display text-[2.4rem] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[3.4rem]">
              {page.h1}
            </h1>
            <p className="mt-4 max-w-[62ch] text-[1.02rem] leading-relaxed text-[#36443e]">{page.lede}</p>
          </div>
          <ul
            className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium text-ink lg:flex-col lg:items-end lg:text-right"
            aria-label="What you get"
          >
            {["No sign-up", "No watermark", "No invoice limit", "Data stays on your device"].map((t) => (
              <li key={t} className="flex items-center gap-2 lg:flex-row-reverse">
                <svg viewBox="0 0 10 10" className="h-2.5 w-2.5 shrink-0" aria-hidden>
                  <polygon points="3,0 7,0 10,3 10,7 7,10 3,10 0,7 0,3" fill="var(--color-gold)" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Editor initialType={page.docType} />

      <article className="mx-auto mt-20 grid max-w-[1320px] gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="prose-bb">
          {page.steps && (
            <>
              <h2 style={{ marginTop: 0 }}>How it works</h2>
              <ol className="max-w-[68ch] space-y-3">
                {page.steps.map((s, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] items-baseline leading-relaxed text-[#2b3933]">
                    <span className="font-display text-lg font-bold text-gold tabular">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
          {page.sections.map((sec) => (
            <section key={sec.heading}>
              <h2>{sec.heading}</h2>
              {sec.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          ))}

          <h2>Questions people ask</h2>
          <div className="max-w-[68ch] divide-y divide-rule border-y border-rule">
            {page.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-semibold [&::-webkit-details-marker]:hidden">
                  <h3 className="text-[1.02rem] leading-snug">{f.q}</h3>
                  <span className="mt-1 text-graphite transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2" style={{ marginBottom: 0 }}>
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>

        <aside className="lg:pt-2">
          <div className="bg-paper p-6">
            <h2 className="font-display text-lg font-bold">Other free tools</h2>
            <ul className="mt-3 divide-y divide-rule">
              {page.slug && (
                <li>
                  <Link href="/" className="block py-3 hover:text-emerald">
                    <span className="font-semibold">Free invoice generator</span>
                  </Link>
                </li>
              )}
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/${r.slug}/`} className="block py-3 hover:text-emerald">
                    <span className="font-semibold">{r.h1}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-graphite">
                      {r.description.split(". ")[0]}.
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </article>
    </>
  );
}

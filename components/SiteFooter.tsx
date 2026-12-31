import Link from "next/link";
import { LANDINGS } from "@/lib/pages";
import { SITE } from "@/lib/site";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="no-print mt-24 border-t border-rule bg-paper">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark className="h-6 w-6" />
            <span className="font-display text-lg font-bold">{SITE.name}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-graphite">
            Free invoices, quotations and receipts. No sign-up, no watermark. Everything you type stays on your device.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Make a document</h2>
          <ul className="mt-3 space-y-2 text-sm text-graphite">
            <li>
              <Link className="hover:text-ink" href="/">
                Free invoice generator
              </Link>
            </li>
            {LANDINGS.map((p) => (
              <li key={p.slug}>
                <Link className="hover:text-ink" href={`/${p.slug}/`}>
                  {p.h1}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">About</h2>
          <ul className="mt-3 space-y-2 text-sm text-graphite">
            <li>
              <Link className="hover:text-ink" href="/documents/">
                My documents and backup
              </Link>
            </li>
            <li>
              <Link className="hover:text-ink" href="/privacy/">
                Privacy
              </Link>
            </li>
            <li>
              <Link className="hover:text-ink" href="/about/">
                About Mohr
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-rule">
        <p className="mx-auto max-w-[1320px] px-4 py-5 text-xs text-graphite sm:px-6">
          Made in Karachi by {SITE.author}. Not tax advice: check rates and rules that apply to your business.
        </p>
      </div>
    </footer>
  );
}

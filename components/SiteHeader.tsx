import Link from "next/link";
import { LogoMark } from "./Logo";
import { SITE } from "@/lib/site";

const NAV = [
  { href: "/quotation-generator/", label: "Quotation" },
  { href: "/receipt-generator/", label: "Receipt" },
  { href: "/sales-tax-invoice-pakistan/", label: "Sales tax invoice" },
];

export function SiteHeader() {
  return (
    <header className="no-print border-t-[3px] border-t-emerald-deep border-b border-rule/70 bg-desk/90 backdrop-blur supports-[backdrop-filter]:bg-desk/75 sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-[1320px] items-center gap-6 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label={`${SITE.name} home`}
        >
          <LogoMark />
          <span className="font-display text-[1.2rem] font-bold tracking-tight">
            {SITE.name}
          </span>
        </Link>
        <nav
          aria-label="Document types"
          className="ml-auto hidden items-center gap-5 text-sm text-graphite md:flex"
        >
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/documents/"
          className="ml-auto rounded-full border border-ink/15 bg-paper px-3.5 py-1.5 text-sm font-medium hover:border-ink/40 md:ml-0"
        >
          My documents
        </Link>
      </div>
    </header>
  );
}

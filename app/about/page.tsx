import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Mohr — free invoice maker from Karachi",
  description: "Why Mohr exists: free invoices with no sign-up, no watermark and no limits, built for Pakistan.",
  alternates: { canonical: "/about/" },
};

export default function About() {
  return (
    <div className="prose-bb mx-auto max-w-[760px] px-6 py-14">
      <h1 className="font-display text-[2.4rem] font-bold leading-tight tracking-[-0.03em]">About Mohr</h1>
      <p className="mt-4">
        {SITE.name} (
        <span lang="ur" className="font-urdu">
          {SITE.urdu}
        </span>
        , “seal”) is a free tool for freelancers, shops and small businesses in Pakistan to make invoices, quotations
        and receipts.
      </p>
      <p>
        The name comes from the seal that is pressed on a bill to make it official. Its colour is zamurrad, emerald, and
        the emerald-cut octagon in the logo is the same shape as the PAID stamp on every paid invoice.
      </p>
      <p>
        It was built by {SITE.author}, a computer science student in Karachi, after seeing how many free invoice
        websites add a watermark, cap you at a few invoices or ask for a sign-up right when you need the PDF.
      </p>
      <h2>Principles</h2>
      <p>Free means free: no watermark, no limit, no paid plan that hides basic features.</p>
      <p>Your data is yours: it stays in your browser, and you can back it up or delete it at any time.</p>
      <p>Built for local needs: rupees in lakh and crore, IBAN and Raast, JazzCash and Easypaisa, NTN and STRN.</p>
      <p>
        <Link href="/" className="font-semibold text-emerald underline underline-offset-4">
          Make an invoice now
        </Link>
      </p>
    </div>
  );
}

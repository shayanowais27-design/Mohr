import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy | Mohr",
  description: "Mohr keeps your invoices in your own browser. No account, no server copy.",
  alternates: { canonical: "/privacy/" },
};

export default function Privacy() {
  return (
    <div className="prose-bb mx-auto max-w-[760px] px-6 py-14">
      <h1 className="font-display text-[2.4rem] font-bold leading-tight tracking-[-0.03em]">Privacy</h1>
      <p className="mt-4">
        Mohr has no accounts and no database. Everything you type, including client names, amounts, bank details, your
        logo and signature, is saved in your browser&apos;s local storage on your own device. It is never uploaded to
        us.
      </p>
      <h2>PDFs are made on your device</h2>
      <p>The PDF is generated inside your browser. Nothing is sent to a server to create it.</p>
      <h2>Analytics</h2>
      <p>
        The site counts page visits and which buttons are used (for example how many PDFs were downloaded) to see what
        helps people. It never reads or sends what you type into the invoice.
      </p>
      <h2>Deleting your data</h2>
      <p>
        Delete documents from My documents, or clear this site&apos;s data in your browser settings. Because nothing is
        on a server, there is nothing else to delete.
      </p>
    </div>
  );
}

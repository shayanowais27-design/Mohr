import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-28">
      <h1 className="font-display text-4xl font-bold tracking-tight">This page does not exist</h1>
      <p className="mt-3 text-graphite">The link may be old. You can still make your invoice from the home page.</p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-semibold text-white"
      >
        Make an invoice
      </Link>
    </div>
  );
}

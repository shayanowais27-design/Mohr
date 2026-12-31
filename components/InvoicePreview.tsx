"use client";

import { useEffect, useRef, useState } from "react";
import { computeTotals, lineAmount } from "@/lib/calc";
import { docMeta } from "@/lib/defaults";
import { amountInWords, formatDate, formatMoney, formatNumber } from "@/lib/format";
import type { InvoiceDoc, Party } from "@/lib/types";
import { paymentLines } from "@/lib/payment";

const PAGE_W = 794; // A4 at 96 dpi
const PAGE_H = 1123;

/**
 * Fits the A4 page to the column width. CSS zoom (not transform) keeps text sharp.
 */
export function ScaledPage({ children }: { children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.8);
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const z = Math.min(1.2, el.clientWidth / PAGE_W);
      if (z > 0) setZoom(z);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="w-full">
      <div style={{ width: PAGE_W, zoom }}>{children}</div>
    </div>
  );
}

function PartyBlock({ title, p, showTax }: { title: string; p: Party; showTax: boolean }) {
  const empty = !p.name && !p.address && !p.email && !p.phone;
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-semibold text-[#66736d]">{title}</div>
      {empty ? (
        <div className="text-[13px] text-[#aab5af]">Name and address</div>
      ) : (
        <div className="space-y-0.5 text-[13px] leading-snug text-[#26332e]">
          {p.name && <div className="text-[15px] font-semibold text-[#10251f]">{p.name}</div>}
          {p.address && <div className="whitespace-pre-line">{p.address}</div>}
          {(p.phone || p.email) && <div>{[p.phone, p.email].filter(Boolean).join("   ")}</div>}
          {showTax && (p.ntn || p.strn) && (
            <div className="pt-1 text-[12px] text-[#4a5852]">
              {p.ntn && <span>NTN {p.ntn}</span>}
              {p.ntn && p.strn && <span>{"   "}</span>}
              {p.strn && <span>STRN {p.strn}</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function InvoicePreview({ doc, stampKey }: { doc: InvoiceDoc; stampKey?: number }) {
  const t = computeTotals(doc);
  const meta = docMeta(doc.type);
  const isTax = doc.type === "tax-invoice";
  const isReceipt = doc.type === "receipt";
  const isQuote = doc.type === "quotation";
  const accent = doc.accent;
  const pay = paymentLines(doc.payment);
  const showPaid = isReceipt || doc.status === "paid";
  const tpl = doc.template;
  const items = doc.items.filter((i) => i.description || i.rate || i.qty !== 1);
  const rows = items.length ? items : doc.items;

  const dueLabel = isQuote ? "Valid until" : "Due date";
  const partyTitleTo = isReceipt ? "Received from" : isQuote ? "Prepared for" : "Bill to";

  const titleBlock = (
    <div className={tpl === "classic" ? "text-right" : ""}>
      <div
        className="font-display font-bold leading-none tracking-[-0.02em]"
        style={{ fontSize: tpl === "minimal" ? 30 : 40, color: tpl === "minimal" ? "#10251f" : accent }}
      >
        {meta.title}
      </div>
      <div className="mt-2 text-[13px] text-[#4a5852] tabular">
        No. <span className="font-semibold text-[#10251f]">{doc.number || "—"}</span>
      </div>
    </div>
  );

  const brand = (
    <div className="flex items-center gap-4">
      {doc.logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={doc.logo} alt="" className="max-h-16 max-w-[150px] object-contain" />
      ) : null}
      {!doc.logo && doc.from.name ? (
        <div className="font-display text-[22px] font-bold leading-tight text-[#10251f]">{doc.from.name}</div>
      ) : null}
    </div>
  );

  return (
    <article
      className="relative overflow-hidden bg-white text-[#10251f] shadow-[0_1px_0_#cdd8d2,0_18px_40px_-18px_rgba(6,74,54,0.28)]"
      style={{ width: PAGE_W, minHeight: PAGE_H, fontFamily: "var(--font-sans)" }}
      aria-label={`${meta.title} preview`}
    >
      {tpl === "classic" && <div style={{ height: 10, background: accent }} />}

      <div className="flex" style={{ minHeight: tpl === "classic" ? PAGE_H - 10 : PAGE_H }}>
        {tpl === "billbook" && (
          <aside className="relative flex w-[78px] shrink-0 flex-col items-center bg-[#f4f7f5] pt-10">
            <div className="text-[10px] font-semibold text-[#87938d]">No.</div>
            <div
              className="mt-3 font-display font-bold tabular text-[#c8203a]"
              style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontSize: 26, letterSpacing: "0.04em" }}
            >
              {doc.number || "0000"}
            </div>
            <div className="perforation absolute right-[-6px] top-0 h-full w-3" />
          </aside>
        )}

        <div className={`relative flex flex-1 flex-col ${tpl === "minimal" ? "px-16 py-16" : "px-12 py-11"}`}>
          {tpl === "billbook" && (
            <div className="pointer-events-none absolute bottom-0 left-8 top-0 w-px bg-[#c8203a]/35" aria-hidden />
          )}

          <header className={`flex items-start justify-between gap-8 ${tpl === "billbook" ? "pl-4" : ""}`}>
            {tpl === "classic" ? (
              <>
                {brand}
                {titleBlock}
              </>
            ) : (
              <>
                {titleBlock}
                <div className="text-right">{brand}</div>
              </>
            )}
          </header>

          <section className={`mt-10 grid grid-cols-[1fr_1fr_auto] gap-8 ${tpl === "billbook" ? "pl-4" : ""}`}>
            <PartyBlock title="From" p={doc.from} showTax={isTax || !!doc.from.ntn} />
            <PartyBlock title={partyTitleTo} p={doc.to} showTax={isTax || !!doc.to.ntn} />
            <dl className="min-w-[150px] space-y-2 text-right text-[13px]">
              <div>
                <dt className="text-[11px] font-semibold text-[#66736d]">
                  {isReceipt ? "Date received" : "Issue date"}
                </dt>
                <dd className="tabular">{formatDate(doc.issueDate) || "—"}</dd>
              </div>
              {!isReceipt && doc.dueDate && (
                <div>
                  <dt className="text-[11px] font-semibold text-[#66736d]">{dueLabel}</dt>
                  <dd className="tabular">{formatDate(doc.dueDate)}</dd>
                </div>
              )}
              <div>
                <dt className="text-[11px] font-semibold text-[#66736d]">Currency</dt>
                <dd>{doc.currency}</dd>
              </div>
            </dl>
          </section>

          <section className={`mt-9 ${tpl === "billbook" ? "pl-4" : ""}`}>
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr
                  style={
                    tpl === "classic"
                      ? { background: accent, color: "#fff" }
                      : { borderBottom: `2px solid ${tpl === "minimal" ? "#10251f" : accent}` }
                  }
                >
                  <th className="w-8 py-2.5 pl-2 text-left font-semibold">#</th>
                  <th className="py-2.5 text-left font-semibold">Description</th>
                  <th className="w-16 py-2.5 text-right font-semibold">Qty</th>
                  <th className="w-28 py-2.5 text-right font-semibold">Rate</th>
                  <th className="w-32 py-2.5 pr-2 text-right font-semibold">{isTax ? "Value excl. tax" : "Amount"}</th>
                </tr>
              </thead>
              <tbody className={tpl === "billbook" ? "ruled" : ""}>
                {rows.map((it, i) => (
                  <tr key={it.id} className={tpl === "billbook" ? "h-8" : "border-b border-[#e4ebe7]"}>
                    <td className="py-2 pl-2 align-top text-[#87938d] tabular">{i + 1}</td>
                    <td className="py-2 pr-4 align-top whitespace-pre-line">
                      {it.description || <span className="text-[#aab5af]">Item description</span>}
                    </td>
                    <td className="py-2 text-right align-top tabular">{formatNumber(it.qty)}</td>
                    <td className="py-2 text-right align-top tabular">{formatNumber(it.rate)}</td>
                    <td className="py-2 pr-2 text-right align-top font-medium tabular">
                      {formatNumber(lineAmount(it))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className={`relative mt-6 flex justify-between gap-10 ${tpl === "billbook" ? "pl-4" : ""}`}>
            {showPaid && (
              <svg
                key={stampKey}
                viewBox="0 0 230 110"
                width={230}
                height={110}
                className={`stamp ${stampKey ? "stamp-animate" : ""} pointer-events-none absolute left-4 top-16`}
                role="img"
                aria-label="Paid"
              >
                {/* Emerald-cut seal: the Mohr stamp */}
                <polygon
                  points="22,4 208,4 226,22 226,88 208,106 22,106 4,88 4,22"
                  fill="none"
                  stroke="#0b6b4d"
                  strokeWidth="5"
                />
                <polygon
                  points="30,13 200,13 217,30 217,80 200,97 30,97 13,80 13,30"
                  fill="none"
                  stroke="#0b6b4d"
                  strokeWidth="1.5"
                />
                <text
                  x="115"
                  y="73"
                  textAnchor="middle"
                  fill="#0b6b4d"
                  style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 50, letterSpacing: 6 }}
                >
                  PAID
                </text>
              </svg>
            )}

            <div className="max-w-[330px] flex-1 pt-1">
              <div className="text-[11px] font-semibold text-[#66736d]">Amount in words</div>
              <div className="mt-1 text-[13px] italic leading-snug text-[#26332e]">
                {amountInWords(t.total, doc.currency)}
              </div>
            </div>
            <dl className="w-[290px] text-[13px] tabular">
              <Row label={isTax ? "Value excluding tax" : "Subtotal"} value={formatMoney(t.subtotal, doc.currency)} />
              {t.discount > 0 && (
                <Row
                  label={`Discount${doc.discountType === "percent" ? ` (${doc.discountValue}%)` : ""}`}
                  value={`− ${formatMoney(t.discount, doc.currency)}`}
                />
              )}
              {(t.tax > 0 || isTax) && (
                <Row label={`${doc.taxLabel || "Tax"} (${doc.taxRate}%)`} value={formatMoney(t.tax, doc.currency)} />
              )}
              {t.shipping > 0 && <Row label="Delivery" value={formatMoney(t.shipping, doc.currency)} />}
              <div
                className="mt-2 flex items-baseline justify-between py-2.5"
                style={{ borderTop: `2px solid ${tpl === "minimal" ? "#10251f" : accent}` }}
              >
                <dt className="font-semibold">
                  {isTax ? "Value including tax" : isReceipt ? "Amount received" : "Total"}
                </dt>
                <dd className="font-display text-[22px] font-bold" style={{ color: accent }}>
                  {formatMoney(t.total, doc.currency)}
                </dd>
              </div>
              {!isReceipt && !isQuote && t.paid > 0 && (
                <>
                  <Row label="Paid" value={`− ${formatMoney(t.paid, doc.currency)}`} />
                  <div className="flex justify-between border-t border-[#e4ebe7] py-2 font-semibold">
                    <dt>Balance due</dt>
                    <dd>{formatMoney(t.balance, doc.currency)}</dd>
                  </div>
                </>
              )}
            </dl>
          </section>

          <div className="flex-1" />

          <footer className={`mt-10 grid grid-cols-2 gap-10 text-[12.5px] ${tpl === "billbook" ? "pl-4" : ""}`}>
            <div className="space-y-5">
              {pay.length > 0 && !isReceipt && (
                <div>
                  <div className="mb-1.5 text-[11px] font-semibold text-[#66736d]">How to pay</div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5">
                    {pay.map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="text-[#66736d]">{k}</dt>
                        <dd className="break-all font-medium tabular">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              {doc.notes && (
                <div>
                  <div className="mb-1 text-[11px] font-semibold text-[#66736d]">Notes</div>
                  <p className="whitespace-pre-line leading-relaxed">{doc.notes}</p>
                </div>
              )}
              {doc.terms && (
                <div>
                  <div className="mb-1 text-[11px] font-semibold text-[#66736d]">Terms</div>
                  <p className="whitespace-pre-line leading-relaxed">{doc.terms}</p>
                </div>
              )}
            </div>
            <div className="flex flex-col items-end justify-end">
              {doc.signature ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={doc.signature} alt="" className="mb-1 max-h-16 max-w-[180px] object-contain" />
              ) : (
                <div className="h-14" />
              )}
              <div className="w-[200px] border-t border-[#98a49e] pt-1.5 text-center text-[11px] text-[#66736d]">
                {isTax ? "Authorised signature" : "Signature"}
              </div>
            </div>
          </footer>
        </div>
      </div>
    </article>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1.5 text-[#26332e]">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

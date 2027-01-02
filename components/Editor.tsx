"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { computeTotals, lineAmount, num } from "@/lib/calc";
import { ACCENTS, DOC_TYPES, docMeta, emptyParty, newDoc, sampleDoc, uid } from "@/lib/defaults";
import { downloadBlob, imageToDataUrl, pdfFileName, renderPdfBlob } from "@/lib/files";
import { CURRENCIES, formatDate, formatMoney, formatNumber } from "@/lib/format";
import {
  bumpCounter,
  getDoc,
  getProfile,
  listClients,
  listDocs,
  nextNumber,
  rememberClient,
  saveDoc,
  saveProfileFromDoc,
} from "@/lib/storage";
import type { DocType, InvoiceDoc, LineItem, Party, PaymentInfo, TemplateId } from "@/lib/types";
import { InvoicePreview, ScaledPage } from "./InvoicePreview";
import { toast } from "./Toast";
import { track } from "@/lib/analytics";

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function Field({
  label,
  className = "",
  ...rest
}: { label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <input className="field" {...rest} />
    </label>
  );
}

function Area({
  label,
  className = "",
  ...rest
}: { label: string; className?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      <textarea className="field" rows={2} {...rest} />
    </label>
  );
}

function Section({
  title,
  hint,
  children,
  defaultOpen = true,
  id,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  id?: string;
}) {
  return (
    <details open={defaultOpen} className="group border-t border-rule first:border-t-0" id={id}>
      <summary className="flex cursor-pointer list-none items-baseline gap-3 py-5 [&::-webkit-details-marker]:hidden">
        <h2 className="font-display text-[1.15rem] font-bold tracking-tight">{title}</h2>
        {hint && <span className="truncate text-sm text-graphite group-open:hidden">{hint}</span>}
        <svg
          className="ml-auto h-3 w-3 shrink-0 text-graphite transition-transform group-open:rotate-180"
          viewBox="0 0 10 6"
          aria-hidden
        >
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
        </svg>
      </summary>
      <div className="pb-7">{children}</div>
    </details>
  );
}

function ImagePicker({
  label,
  value,
  onChange,
  help,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  help: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <span className="label">{label}</span>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="grid h-16 w-28 place-items-center overflow-hidden rounded-md border border-dashed border-[#b5c4bd] bg-white text-xs text-graphite hover:border-emerald hover:text-emerald"
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="max-h-14 max-w-24 object-contain" />
          ) : (
            "Upload"
          )}
        </button>
        <div className="text-xs leading-relaxed text-graphite">
          {help}
          {value && (
            <button type="button" onClick={() => onChange("")} className="ml-2 font-medium text-danger hover:underline">
              Remove
            </button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              onChange(await imageToDataUrl(f));
            } catch (err) {
              toast((err as Error).message, "error");
            }
          }}
        />
      </div>
    </div>
  );
}

const TEMPLATES: { id: TemplateId; name: string; note: string }[] = [
  { id: "billbook", name: "Bill book", note: "Perforated stub, red serial" },
  { id: "classic", name: "Classic", note: "Colour band, filled header" },
  { id: "minimal", name: "Minimal", note: "Quiet, lots of white" },
];

function TemplateThumb({ id, accent }: { id: TemplateId; accent: string }) {
  return (
    <svg viewBox="0 0 60 80" className="h-full w-full" aria-hidden>
      <rect width="60" height="80" fill="#fff" />
      {id === "billbook" && (
        <>
          <rect width="11" height="80" fill="#f2f6f4" />
          <line x1="11" y1="0" x2="11" y2="80" stroke="#c3cfc9" strokeDasharray="2 2" />
          <rect x="4" y="10" width="3" height="16" fill="#c8203a" />
          <line x1="16" y1="0" x2="16" y2="80" stroke="#c8203a" strokeOpacity=".35" />
          <rect x="19" y="8" width="22" height="5" fill={accent} />
          {[34, 40, 46, 52].map((y) => (
            <line key={y} x1="19" x2="54" y1={y} y2={y} stroke="#e1e8e4" />
          ))}
          <line x1="19" x2="54" y1="29" y2="29" stroke={accent} />
        </>
      )}
      {id === "classic" && (
        <>
          <rect width="60" height="4" fill={accent} />
          <rect x="34" y="10" width="20" height="5" fill={accent} />
          <rect x="6" y="10" width="10" height="7" fill="#dde5e1" />
          <rect x="6" y="28" width="48" height="5" fill={accent} />
          {[39, 45, 51].map((y) => (
            <line key={y} x1="6" x2="54" y1={y} y2={y} stroke="#e1e8e4" />
          ))}
        </>
      )}
      {id === "minimal" && (
        <>
          <rect x="9" y="11" width="16" height="4" fill="#10251f" />
          <line x1="9" x2="51" y1="31" y2="31" stroke="#10251f" />
          {[38, 44, 50].map((y) => (
            <line key={y} x1="9" x2="51" y1={y} y2={y} stroke="#edf2ef" />
          ))}
          <rect x="38" y="58" width="13" height="4" fill={accent} />
        </>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Editor                                                             */
/* ------------------------------------------------------------------ */

function hasContent(d: InvoiceDoc) {
  return Boolean(d.to.name.trim() || d.items.some((i) => i.description.trim() || num(i.rate) > 0));
}

export function Editor({ initialType = "invoice" }: { initialType?: DocType }) {
  const [doc, setDoc] = useState<InvoiceDoc | null>(null);
  const [clients, setClients] = useState<Party[]>([]);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [busy, setBusy] = useState<"" | "pdf" | "share">("");
  const [stampKey, setStampKey] = useState(0);
  const [resume, setResume] = useState<InvoiceDoc | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load: ?id=... opens a saved document, ?type=... picks a type, otherwise a fresh one.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const t = (params.get("type") as DocType) || initialType;
    const type = DOC_TYPES.some((d) => d.id === t) ? t : "invoice";
    const existing = id ? getDoc(id) : undefined;
    if (existing) {
      setDoc(existing);
    } else {
      setDoc(newDoc(type, nextNumber(type), getProfile()));
      const recent = listDocs()[0];
      if (recent && Date.now() - new Date(recent.updatedAt).getTime() < 1000 * 60 * 60 * 24 * 3) setResume(recent);
    }
    setClients(listClients());
  }, [initialType]);

  const persist = useCallback((d: InvoiceDoc, silent = true) => {
    if (!hasContent(d)) return true;
    const ok = saveDoc(d);
    if (!ok) {
      toast("Storage is full. Remove the logo or delete old documents.", "error");
      return false;
    }
    bumpCounter(d.type, d.number);
    saveProfileFromDoc(d);
    if (d.to.name.trim()) rememberClient(d.to);
    if (!silent) toast("Saved on this device");
    return true;
  }, []);

  // Autosave a moment after typing stops.
  useEffect(() => {
    if (!doc) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => persist(doc), 700);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [doc, persist]);

  const update = useCallback(<K extends keyof InvoiceDoc>(key: K, value: InvoiceDoc[K]) => {
    setDoc((d) => (d ? { ...d, [key]: value } : d));
  }, []);
  const setFrom = (k: keyof Party, v: string) => setDoc((d) => (d ? { ...d, from: { ...d.from, [k]: v } } : d));
  const setTo = (k: keyof Party, v: string) => setDoc((d) => (d ? { ...d, to: { ...d.to, [k]: v } } : d));
  const setPay = (k: keyof PaymentInfo, v: string) =>
    setDoc((d) => (d ? { ...d, payment: { ...d.payment, [k]: v } } : d));
  const setItem = (id: string, patch: Partial<LineItem>) =>
    setDoc((d) => (d ? { ...d, items: d.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) } : d));

  const totals = useMemo(() => (doc ? computeTotals(doc) : null), [doc]);

  if (!doc || !totals) {
    return <div className="mx-auto h-[70vh] max-w-[1320px] animate-pulse rounded-xl bg-white/40" aria-busy />;
  }

  const meta = docMeta(doc.type);
  const isTax = doc.type === "tax-invoice";
  const isReceipt = doc.type === "receipt";
  const isQuote = doc.type === "quotation";

  function switchType(type: DocType) {
    setDoc((d) => {
      if (!d || d.type === type) return d;
      const autoNumbered = /^[A-Z]+-\d{4}$/.test(d.number);
      return {
        ...d,
        type,
        number: autoNumbered ? nextNumber(type) : d.number,
        taxLabel: type === "tax-invoice" ? "Sales tax" : d.taxLabel === "Sales tax" ? "Tax" : d.taxLabel,
        taxRate: type === "tax-invoice" && d.taxRate === 0 ? 18 : d.taxRate,
        status: type === "receipt" ? "paid" : d.status === "paid" && d.type === "receipt" ? "draft" : d.status,
        dueDate: type === "receipt" ? "" : d.dueDate,
      };
    });
  }

  function startNew(type: DocType = doc!.type) {
    persist(doc!);
    setDoc(newDoc(type, nextNumber(type), getProfile()));
    setResume(null);
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function loadExample() {
    const ex = sampleDoc(doc!.type);
    ex.number = doc!.number;
    setDoc(ex);
    toast("Example filled in. Change anything you like.");
    track("example_filled", { doc_type: doc!.type });
  }

  function pickClient(name: string) {
    setTo("name", name);
    const c = clients.find((x) => x.name.toLowerCase() === name.trim().toLowerCase());
    if (c) setDoc((d) => (d ? { ...d, to: { ...c } } : d));
  }

  function validate(): string | null {
    if (!doc!.number.trim()) return "Add a document number.";
    if (!doc!.items.some((i) => i.description.trim())) return "Add at least one item with a description.";
    return null;
  }

  async function downloadPdf() {
    const problem = validate();
    if (problem) return toast(problem, "error");
    setBusy("pdf");
    try {
      persist(doc!);
      const blob = await renderPdfBlob(doc!);
      await downloadBlob(blob, pdfFileName(doc!));
      toast("PDF downloaded");
      track("pdf_download", { doc_type: doc!.type, template: doc!.template, currency: doc!.currency });
    } catch (e) {
      if ((e as { code?: string }).code === "declined") return;
      console.error(e);
      toast("The PDF could not be created. Try removing the logo and download again.", "error");
    } finally {
      setBusy("");
    }
  }

  async function shareWhatsApp() {
    const problem = validate();
    if (problem) return toast(problem, "error");
    setBusy("share");
    const d = doc!;
    const text = `${meta.title} ${d.number} from ${d.from.name || "us"}\nTotal: ${formatMoney(totals!.total, d.currency)}${
      !isReceipt && !isQuote && d.dueDate ? `\nDue: ${d.dueDate}` : ""
    }`;
    try {
      persist(d);
      const blob = await renderPdfBlob(d);
      const file = new File([blob], pdfFileName(d), { type: "application/pdf" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text });
        track("share", { doc_type: d.type, method: "share_sheet" });
      } else {
        await downloadBlob(blob, file.name);
        window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n(PDF attached)")}`, "_blank", "noopener");
        toast("PDF downloaded. Attach it in the WhatsApp chat.");
        track("share", { doc_type: d.type, method: "whatsapp_web" });
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("Sharing did not work on this browser. Use Download PDF.", "error");
    } finally {
      setBusy("");
    }
  }

  /**
   * Email: a website cannot attach files to Gmail by itself, so on phones we use the share sheet
   * (Gmail gets the PDF attached), and on computers we download the PDF and open a Gmail draft
   * with the client's address, subject and message already written.
   */
  async function emailInvoice() {
    const problem = validate();
    if (problem) return toast(problem, "error");
    const d = doc!;
    const total = formatMoney(isReceipt || isQuote ? totals!.total : totals!.balance, d.currency);
    const subject = `${meta.title} ${d.number}${d.from.name ? ` from ${d.from.name}` : ""}`;
    const due = !isReceipt && d.dueDate ? `, due ${formatDate(d.dueDate)}` : "";
    const body = [
      `Hello${d.to.name ? ` ${d.to.name}` : ""},`,
      "",
      isReceipt
        ? `Please find attached receipt ${d.number} for ${total}. Thank you for your payment.`
        : `Please find attached ${meta.title.toLowerCase()} ${d.number} for ${total}${due}.`,
      "",
      "Thank you,",
      d.from.name || "",
    ].join("\n");
    const isPhone = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    setBusy("share");
    try {
      persist(d);
      const blob = await renderPdfBlob(d);
      const file = new File([blob], pdfFileName(d), { type: "application/pdf" });
      if (isPhone && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: subject, text: body });
        track("email", { doc_type: d.type, method: "share_sheet" });
      } else {
        await downloadBlob(blob, file.name);
        const url =
          "https://mail.google.com/mail/?view=cm&fs=1" +
          `&to=${encodeURIComponent(d.to.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(url, "_blank", "noopener");
        toast("PDF downloaded. Drag it into the Gmail draft to attach it.");
        track("email", { doc_type: d.type, method: "gmail_draft" });
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("Email did not open. Use Download PDF and attach it.", "error");
    } finally {
      setBusy("");
    }
  }

  function togglePaid() {
    const paid = doc!.status !== "paid";
    update("status", paid ? "paid" : "unpaid");
    if (paid) {
      setStampKey((k) => k + 1);
      track("mark_paid", { doc_type: doc!.type });
    }
    toast(paid ? "Marked as paid" : "Marked as unpaid");
  }

  function convertToInvoice() {
    persist(doc!);
    const inv: InvoiceDoc = {
      ...doc!,
      id: uid(),
      type: "invoice",
      number: nextNumber("invoice"),
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: doc!.notes || `As per quotation ${doc!.number}.`,
    };
    setDoc(inv);
    toast(`Invoice ${inv.number} created from quotation ${doc!.number}`);
    track("quotation_converted");
  }

  return (
    <div className="fade-in mx-auto max-w-[1320px] px-4 sm:px-6">
      {/* Document type switch: drawn as the coloured tabs of a bill book */}
      <div className="no-print flex flex-col-reverse gap-2 sm:flex-row sm:items-end">
        <div
          className="-mx-4 flex items-end gap-x-1 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
          role="tablist"
          aria-label="Document type"
        >
          {DOC_TYPES.map((t) => {
            const active = t.id === doc.type;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => switchType(t.id)}
                className={`shrink-0 whitespace-nowrap rounded-t-lg px-4 pb-2.5 pt-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-paper text-emerald-deep shadow-[inset_0_4px_0_var(--color-gold)]"
                    : "bg-transparent text-graphite hover:bg-white/50 hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 sm:ml-auto sm:pb-2">
          <button onClick={loadExample} className="btn btn-secondary btn-sm">
            Fill an example
          </button>
          <button onClick={() => startNew()} className="btn btn-secondary btn-sm">
            New {meta.label.toLowerCase()}
          </button>
        </div>
      </div>

      {resume && resume.id !== doc.id && (
        <div className="no-print flex flex-wrap items-center gap-3 bg-mist px-5 py-3 text-sm">
          <span>
            Continue{" "}
            <strong>
              {docMeta(resume.type).title} {resume.number}
            </strong>
            {resume.to.name ? ` for ${resume.to.name}` : ""}?
          </span>
          <button
            className="font-semibold text-emerald hover:underline"
            onClick={() => {
              setDoc(resume);
              setResume(null);
            }}
          >
            Open it
          </button>
          <button className="ml-auto text-graphite hover:text-ink" onClick={() => setResume(null)} aria-label="Dismiss">
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-0 bg-paper lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,500px)_minmax(0,1fr)]">
        {/* ------------------------------ form ------------------------------ */}
        <div className={`min-w-0 px-5 pb-28 pt-2 sm:px-8 lg:block lg:pb-10 ${view === "edit" ? "block" : "hidden"}`}>
          <Section title="Details" hint={`${meta.title} ${doc.number}`}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <Field
                label={`${meta.title} number`}
                value={doc.number}
                onChange={(e) => update("number", e.target.value)}
              />
              <label className="block">
                <span className="label">Currency</span>
                <select className="field" value={doc.currency} onChange={(e) => update("currency", e.target.value)}>
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <Field
                label={isReceipt ? "Date received" : "Issue date"}
                type="date"
                value={doc.issueDate}
                onChange={(e) => update("issueDate", e.target.value)}
              />
              {!isReceipt && (
                <Field
                  label={isQuote ? "Valid until" : "Due date"}
                  type="date"
                  value={doc.dueDate}
                  onChange={(e) => update("dueDate", e.target.value)}
                />
              )}
            </div>
          </Section>

          <Section title="Your business" hint={doc.from.name || "Remembered for next time"}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <Field
                className="col-span-2"
                label="Business or your name"
                autoComplete="organization"
                value={doc.from.name}
                onChange={(e) => setFrom("name", e.target.value)}
                placeholder="Ayesha Studio"
              />
              <Area
                className="col-span-2"
                label="Address"
                value={doc.from.address}
                onChange={(e) => setFrom("address", e.target.value)}
                placeholder="Shop / office, area, city"
              />
              <Field
                label="Phone"
                type="tel"
                value={doc.from.phone}
                onChange={(e) => setFrom("phone", e.target.value)}
                placeholder="+92 3xx xxxxxxx"
              />
              <Field
                label="Email"
                type="email"
                value={doc.from.email}
                onChange={(e) => setFrom("email", e.target.value)}
              />
              <Field
                className={isTax ? "" : "col-span-2"}
                label={isTax ? "NTN" : "NTN (optional)"}
                value={doc.from.ntn}
                onChange={(e) => setFrom("ntn", e.target.value)}
              />
              {isTax && <Field label="STRN" value={doc.from.strn} onChange={(e) => setFrom("strn", e.target.value)} />}
              <div className="col-span-2">
                <ImagePicker
                  label="Logo"
                  value={doc.logo}
                  onChange={(v) => update("logo", v)}
                  help="PNG or JPG. It is resized and kept on this device."
                />
              </div>
            </div>
          </Section>

          <Section title={isReceipt ? "Received from" : isQuote ? "Prepared for" : "Client"} hint={doc.to.name}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <label className="col-span-2 block">
                <span className="label">Client name</span>
                <input
                  className="field"
                  list="bb-clients"
                  value={doc.to.name}
                  onChange={(e) => pickClient(e.target.value)}
                  placeholder={clients.length ? "Type or pick a saved client" : "Chai Point Pvt. Ltd."}
                />
                <datalist id="bb-clients">
                  {clients.map((c) => (
                    <option key={c.name} value={c.name} />
                  ))}
                </datalist>
              </label>
              <Area
                className="col-span-2"
                label="Address"
                value={doc.to.address}
                onChange={(e) => setTo("address", e.target.value)}
              />
              <Field label="Phone" type="tel" value={doc.to.phone} onChange={(e) => setTo("phone", e.target.value)} />
              <Field label="Email" type="email" value={doc.to.email} onChange={(e) => setTo("email", e.target.value)} />
              {isTax && (
                <>
                  <Field label="Buyer NTN or CNIC" value={doc.to.ntn} onChange={(e) => setTo("ntn", e.target.value)} />
                  <Field label="Buyer STRN" value={doc.to.strn} onChange={(e) => setTo("strn", e.target.value)} />
                </>
              )}
            </div>
          </Section>

          <Section title="Items" hint={`${doc.items.length} ${doc.items.length === 1 ? "line" : "lines"}`}>
            <ol className="space-y-7">
              {doc.items.map((it, i) => (
                <li key={it.id} className="grid grid-cols-[1.25rem_1fr] gap-x-2">
                  <span className="pt-[1.55rem] text-xs font-semibold text-gold tabular">{i + 1}</span>
                  <div>
                    <label className="block">
                      <span className="sr-only">Item {i + 1} description</span>
                      <textarea
                        className="field"
                        rows={1}
                        value={it.description}
                        placeholder="What did you sell or do?"
                        onChange={(e) => setItem(it.id, { description: e.target.value })}
                      />
                    </label>
                    <div className="mt-2 grid grid-cols-[4.5rem_1fr_auto_auto] items-end gap-x-4">
                      <label className="block">
                        <span className="label">Qty</span>
                        <input
                          className="field tabular"
                          inputMode="decimal"
                          type="number"
                          min={0}
                          step="any"
                          value={Number.isFinite(it.qty) ? it.qty : ""}
                          onChange={(e) => setItem(it.id, { qty: e.target.value === "" ? 0 : num(e.target.value) })}
                        />
                      </label>
                      <label className="block">
                        <span className="label">Rate</span>
                        <input
                          className="field tabular"
                          inputMode="decimal"
                          type="number"
                          min={0}
                          step="any"
                          value={it.rate || ""}
                          placeholder="0"
                          onChange={(e) => setItem(it.id, { rate: num(e.target.value) })}
                        />
                      </label>
                      <div className="pb-2 text-right text-sm font-semibold tabular">
                        {formatNumber(lineAmount(it))}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove item ${i + 1}`}
                        disabled={doc.items.length === 1}
                        onClick={() =>
                          update(
                            "items",
                            doc.items.filter((x) => x.id !== it.id),
                          )
                        }
                        className="mb-1 grid h-8 w-8 place-items-center rounded-full text-graphite hover:bg-desk hover:text-danger disabled:invisible"
                      >
                        <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
                          <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => update("items", [...doc.items, { id: uid(), description: "", qty: 1, rate: 0 }])}
              className="btn btn-secondary btn-sm mt-6"
            >
              Add item
            </button>
          </Section>

          <Section title="Discount, tax and delivery" hint={formatMoney(totals.total, doc.currency)}>
            <div className="grid grid-cols-2 gap-x-6 gap-y-5">
              <div>
                <span className="label">Discount</span>
                <div className="flex items-end gap-2">
                  <input
                    className="field tabular"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    value={doc.discountValue || ""}
                    placeholder="0"
                    onChange={(e) => update("discountValue", num(e.target.value))}
                    aria-label="Discount amount"
                  />
                  <div
                    className="mb-1 flex rounded-full bg-desk p-0.5 text-xs font-semibold"
                    role="group"
                    aria-label="Discount type"
                  >
                    {(["percent", "flat"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={doc.discountType === k}
                        onClick={() => update("discountType", k)}
                        className={`rounded-full px-2.5 py-1 ${doc.discountType === k ? "bg-paper shadow-sm" : "text-graphite"}`}
                      >
                        {k === "percent" ? "%" : doc.currency}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <Field
                label="Delivery charges"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                value={doc.shipping || ""}
                placeholder="0"
                onChange={(e) => update("shipping", num(e.target.value))}
              />
              <Field
                label="Tax name"
                value={doc.taxLabel}
                onChange={(e) => update("taxLabel", e.target.value)}
                placeholder="Sales tax"
              />
              <Field
                label="Tax rate %"
                type="number"
                inputMode="decimal"
                min={0}
                max={100}
                step="any"
                value={doc.taxRate || ""}
                placeholder="0"
                onChange={(e) => update("taxRate", num(e.target.value))}
              />
              {!isReceipt && !isQuote && (
                <Field
                  label="Already paid (advance)"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={doc.amountPaid || ""}
                  placeholder="0"
                  onChange={(e) => update("amountPaid", num(e.target.value))}
                />
              )}
            </div>
            {isTax && (
              <p className="mt-4 text-xs leading-relaxed text-graphite">
                18% is the standard federal rate on goods. Services are taxed by provinces at their own rates. Check
                which rate applies to you.
              </p>
            )}
          </Section>

          {!isReceipt && (
            <Section title="How you get paid" hint="Bank, Raast, wallets" defaultOpen={false}>
              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                <Field
                  label="Bank name"
                  value={doc.payment.bankName}
                  onChange={(e) => setPay("bankName", e.target.value)}
                  placeholder="Meezan Bank"
                />
                <Field
                  label="Account title"
                  value={doc.payment.accountTitle}
                  onChange={(e) => setPay("accountTitle", e.target.value)}
                />
                <Field
                  className="col-span-2"
                  label="IBAN"
                  value={doc.payment.iban}
                  onChange={(e) => setPay("iban", e.target.value.toUpperCase().replace(/\s/g, ""))}
                  placeholder="PK00XXXX0000000000000000"
                  maxLength={34}
                />
                <Field
                  label="Raast ID"
                  value={doc.payment.raast}
                  onChange={(e) => setPay("raast", e.target.value)}
                  placeholder="Mobile number"
                />
                <Field
                  label="JazzCash / Easypaisa"
                  value={doc.payment.wallet}
                  onChange={(e) => setPay("wallet", e.target.value)}
                />
                <Field
                  label="Payoneer email"
                  value={doc.payment.payoneer}
                  onChange={(e) => setPay("payoneer", e.target.value)}
                />
                <Field label="Wise email" value={doc.payment.wise} onChange={(e) => setPay("wise", e.target.value)} />
                <Field
                  className="col-span-2"
                  label="PayPal email"
                  value={doc.payment.paypal}
                  onChange={(e) => setPay("paypal", e.target.value)}
                />
              </div>
              {doc.payment.iban &&
                !/^PK\d{2}[A-Z]{4}\d{16}$/.test(doc.payment.iban) &&
                doc.payment.iban.startsWith("PK") && (
                  <p className="mt-3 text-xs text-danger">
                    A Pakistani IBAN has 24 characters: PK, 2 digits, 4 letters, 16 digits.
                  </p>
                )}
            </Section>
          )}

          <Section title="Notes and terms" defaultOpen={false} hint="Thank-you note, advance, warranty">
            <div className="space-y-5">
              <Area
                label="Notes"
                value={doc.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Thank you for your business."
              />
              <Area
                label="Terms"
                value={doc.terms}
                onChange={(e) => update("terms", e.target.value)}
                placeholder={isQuote ? "50% advance. Prices valid until the date above." : "Payment within 7 days."}
              />
            </div>
          </Section>

          <Section title="Look" hint={TEMPLATES.find((t) => t.id === doc.template)?.name}>
            <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Template">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={doc.template === t.id}
                  onClick={() => update("template", t.id)}
                  className={`group rounded-lg p-1.5 text-left ring-2 transition-colors ${
                    doc.template === t.id ? "ring-emerald" : "ring-[#c9d5cf] hover:ring-[#9fb3a9]"
                  }`}
                >
                  <div className="aspect-[3/4] overflow-hidden rounded border border-rule bg-white">
                    <TemplateThumb id={t.id} accent={doc.accent} />
                  </div>
                  <div className="mt-1.5 px-0.5 text-[13px] font-semibold">{t.name}</div>
                  <div className="px-0.5 text-[11px] leading-snug text-graphite">{t.note}</div>
                </button>
              ))}
            </div>
            <div className="mt-6">
              <span className="label">
                Ink colour:{" "}
                <span className="font-semibold text-ink">
                  {ACCENTS.find((a) => a.hex === doc.accent)?.name ?? "Custom"}
                </span>
              </span>
              <div className="mt-2 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Ink colour">
                {ACCENTS.map((a) => (
                  <button
                    key={a.hex}
                    type="button"
                    role="radio"
                    aria-checked={doc.accent === a.hex}
                    aria-label={a.name}
                    title={a.name}
                    onClick={() => update("accent", a.hex)}
                    className={`h-8 w-8 rounded-full ring-offset-2 transition-shadow ${doc.accent === a.hex ? "ring-2 ring-ink" : ""}`}
                    style={{ background: a.hex }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-6">
              <ImagePicker
                label="Signature or stamp"
                value={doc.signature}
                onChange={(v) => update("signature", v)}
                help="Sign on white paper, take a photo and upload it."
              />
            </div>
          </Section>
        </div>

        {/* ------------------------------ preview ------------------------------ */}
        <div
          className={`min-w-0 overflow-x-clip border-rule bg-[#dbe5e0] lg:block lg:border-l ${view === "preview" ? "block" : "hidden"}`}
        >
          <div data-lenis-prevent className="px-4 pb-28 pt-5 sm:px-8 lg:sticky lg:top-[59px] lg:max-h-[calc(100dvh-59px)] lg:overflow-y-auto lg:pb-6 lg:pt-0">
            <div className="no-print sticky top-0 z-10 -mx-8 mb-4 hidden flex-wrap items-center gap-2 bg-[#dbe5e0]/95 px-8 pb-3 pt-5 backdrop-blur lg:flex">
              <button onClick={downloadPdf} disabled={!!busy} className="btn btn-primary btn-sm">
                {busy === "pdf" ? "Preparing PDF…" : "Download PDF"}
              </button>
              <button onClick={shareWhatsApp} disabled={!!busy} className="btn btn-secondary btn-sm">
                {busy === "share" ? "Preparing…" : "Send on WhatsApp"}
              </button>
              <button onClick={emailInvoice} disabled={!!busy} className="btn btn-secondary btn-sm">
                Email
              </button>
              {!isReceipt && !isQuote && (
                <button onClick={togglePaid} className="btn btn-secondary btn-sm">
                  {doc.status === "paid" ? "Mark as unpaid" : "Mark as paid"}
                </button>
              )}
              {isQuote && (
                <button onClick={convertToInvoice} className="btn btn-secondary btn-sm">
                  Convert to invoice
                </button>
              )}
              <div className="ml-auto text-right">
                <div className="text-xs text-graphite">{isReceipt ? "Received" : t_label(doc)}</div>
                <div className="font-display text-xl font-bold tabular">
                  {formatMoney(
                    isReceipt || isQuote || doc.status === "paid" ? totals.total : totals.balance,
                    doc.currency,
                  )}
                </div>
              </div>
            </div>
            {/* Phone: the actions the desktop toolbar has but the bottom bar does not */}
            <div className="no-print mb-4 flex flex-wrap items-center gap-2 lg:hidden">
              <button onClick={emailInvoice} disabled={!!busy} className="btn btn-secondary btn-sm">
                Email
              </button>
              {!isReceipt && !isQuote && (
                <button onClick={togglePaid} className="btn btn-secondary btn-sm">
                  {doc.status === "paid" ? "Mark as unpaid" : "Mark as paid"}
                </button>
              )}
              {isQuote && (
                <button onClick={convertToInvoice} className="btn btn-secondary btn-sm">
                  Convert to invoice
                </button>
              )}
              <div className="ml-auto text-right">
                <div className="text-xs text-graphite">{isReceipt ? "Received" : t_label(doc)}</div>
                <div className="font-display text-lg font-bold tabular">
                  {formatMoney(
                    isReceipt || isQuote || doc.status === "paid" ? totals.total : totals.balance,
                    doc.currency,
                  )}
                </div>
              </div>
            </div>
            <ScaledPage>
              <InvoicePreview doc={doc} stampKey={stampKey} />
            </ScaledPage>
            <p className="no-print mt-3 text-center text-xs text-graphite">
              Saved automatically on this device.{" "}
              <Link href="/documents/" className="underline underline-offset-2">
                See all documents
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Mobile action bar */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-rule bg-paper/95 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-desk p-1 text-sm font-semibold">
            {(["edit", "preview"] as const).map((v) => (
              <button
                key={v}
                onClick={() => {
                  setView(v);
                  window.scrollTo({ top: 0 });
                }}
                aria-pressed={view === v}
                className={`rounded-full px-3.5 py-1.5 ${view === v ? "bg-paper shadow-sm" : "text-graphite"}`}
              >
                {v === "edit" ? "Edit" : "Preview"}
              </button>
            ))}
          </div>
          <button
            onClick={shareWhatsApp}
            disabled={!!busy}
            aria-label="Send on WhatsApp"
            className="ml-auto grid h-10 w-10 place-items-center rounded-full bg-paper text-[#0d7a43] ring-1 ring-[#0d7a43]/40"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
            </svg>
          </button>
          <button onClick={downloadPdf} disabled={!!busy} className="btn btn-primary">
            {busy === "pdf" ? "Preparing…" : "Download PDF"}
          </button>
        </div>
      </div>
    </div>
  );
}

function t_label(doc: InvoiceDoc) {
  if (doc.type === "quotation") return "Quoted total";
  return doc.status === "paid" ? "Paid in full" : "Balance due";
}

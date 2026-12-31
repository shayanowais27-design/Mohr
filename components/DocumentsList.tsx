"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { computeTotals } from "@/lib/calc";
import { DOC_TYPES, docMeta, uid } from "@/lib/defaults";
import { downloadBlob, pdfFileName, renderPdfBlob } from "@/lib/files";
import { formatDate, formatMoney } from "@/lib/format";
import { bumpCounter, deleteDoc, exportBackup, importBackup, listDocs, nextNumber, saveDoc } from "@/lib/storage";
import type { DocType, InvoiceDoc } from "@/lib/types";
import { toast } from "./Toast";

type Filter = "all" | DocType | "unpaid" | "paid";

function statusOf(d: InvoiceDoc): { label: string; tone: string } {
  if (d.type === "quotation") return { label: "Quotation", tone: "text-graphite" };
  if (d.type === "receipt" || d.status === "paid") return { label: "Paid", tone: "text-emerald" };
  const overdue = d.dueDate && d.dueDate < new Date().toISOString().slice(0, 10);
  return overdue ? { label: "Overdue", tone: "text-danger" } : { label: "Unpaid", tone: "text-[#b25e00]" };
}

export function DocumentsList() {
  const [docs, setDocs] = useState<InvoiceDoc[] | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = () => setDocs(listDocs());
    load();
    window.addEventListener("bb-storage", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("bb-storage", load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const shown = useMemo(() => {
    if (!docs) return [];
    const term = q.trim().toLowerCase();
    return docs.filter((d) => {
      if (filter === "unpaid" && !(d.type !== "quotation" && d.type !== "receipt" && d.status !== "paid")) return false;
      if (filter === "paid" && statusOf(d).label !== "Paid") return false;
      if (["invoice", "tax-invoice", "quotation", "receipt"].includes(filter) && d.type !== filter) return false;
      if (!term) return true;
      return [d.number, d.to.name, d.from.name, ...d.items.map((i) => i.description)]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [docs, q, filter]);

  // Money still owed to you, per currency.
  const outstanding = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of docs ?? []) {
      if (d.type === "quotation" || d.type === "receipt" || d.status === "paid") continue;
      m.set(d.currency, (m.get(d.currency) ?? 0) + computeTotals(d).balance);
    }
    return [...m.entries()].filter(([, v]) => v > 0);
  }, [docs]);

  function duplicate(d: InvoiceDoc, type: DocType = d.type) {
    const now = new Date().toISOString();
    const copy: InvoiceDoc = {
      ...d,
      id: uid(),
      type,
      number: nextNumber(type),
      status: type === "receipt" ? "paid" : "draft",
      amountPaid: 0,
      createdAt: now,
      updatedAt: now,
      notes: type !== d.type && d.type === "quotation" ? d.notes || `As per quotation ${d.number}.` : d.notes,
    };
    saveDoc(copy);
    bumpCounter(type, copy.number);
    toast(`${docMeta(type).title} ${copy.number} created`);
  }

  function togglePaid(d: InvoiceDoc) {
    saveDoc({ ...d, status: d.status === "paid" ? "unpaid" : "paid" });
  }

  // Two-step delete inside the page (browser confirm dialogs are blocked in some embeds).
  const [confirmId, setConfirmId] = useState<string | null>(null);
  function remove(d: InvoiceDoc) {
    if (confirmId !== d.id) {
      setConfirmId(d.id);
      setTimeout(() => setConfirmId((c) => (c === d.id ? null : c)), 4000);
      return;
    }
    deleteDoc(d.id);
    setConfirmId(null);
    toast(`${d.number} deleted`);
  }

  async function download(d: InvoiceDoc) {
    try {
      await downloadBlob(await renderPdfBlob(d), pdfFileName(d));
    } catch (e) {
      if ((e as { code?: string }).code !== "declined") toast("The PDF could not be created.", "error");
    }
  }

  async function backup() {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    try {
      await downloadBlob(blob, `mohr-backup-${new Date().toISOString().slice(0, 10)}.json`);
      toast("Backup downloaded");
    } catch (e) {
      if ((e as { code?: string }).code !== "declined") toast("The backup could not be saved.", "error");
    }
  }

  async function restore(file: File) {
    try {
      const { docs: n } = importBackup(await file.text());
      toast(`Restored ${n} documents`);
    } catch (e) {
      toast((e as Error).message || "That file could not be read.", "error");
    }
  }

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "unpaid", label: "Unpaid" },
    { id: "paid", label: "Paid" },
    ...DOC_TYPES.map((t) => ({ id: t.id as Filter, label: t.label })),
  ];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[2.4rem] font-bold leading-none tracking-[-0.03em]">My documents</h1>
          <p className="mt-3 max-w-[60ch] text-graphite">
            Everything here is stored in this browser only. Download a backup now and then, and restore it on a new
            phone or laptop.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={backup}
            className="rounded-full bg-paper px-4 py-2 text-sm font-semibold ring-1 ring-ink/15 hover:ring-ink/40"
          >
            Download backup
          </button>
          <button
            onClick={() => fileInput.current?.click()}
            className="rounded-full bg-paper px-4 py-2 text-sm font-semibold ring-1 ring-ink/15 hover:ring-ink/40"
          >
            Restore
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) restore(f);
            }}
          />
        </div>
      </div>

      {outstanding.length > 0 && (
        <div className="mt-8 flex flex-wrap items-baseline gap-x-10 gap-y-2 border-l-4 border-gold bg-paper px-6 py-5">
          <span className="text-sm font-semibold text-graphite">Still to collect</span>
          {outstanding.map(([cur, v]) => (
            <span key={cur} className="font-display text-2xl font-bold tabular">
              {formatMoney(v, cur)}
            </span>
          ))}
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by number, client or item"
          aria-label="Search documents"
          className="field max-w-xs bg-transparent"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter">
          {filters.map((f) => (
            <button
              key={f.id}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1.5 text-sm ${
                filter === f.id ? "bg-emerald-deep font-semibold text-white" : "bg-paper text-graphite hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {docs === null ? (
        <div className="mt-6 h-40 animate-pulse bg-white/50" />
      ) : docs.length === 0 ? (
        <div className="mt-6 bg-paper px-8 py-14 text-center">
          <h2 className="font-display text-xl font-bold">No documents yet</h2>
          <p className="mt-2 text-graphite">Your invoices appear here as soon as you add a client or an item.</p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-full bg-emerald-deep px-5 py-2.5 text-sm font-semibold text-white"
          >
            Make your first invoice
          </Link>
        </div>
      ) : shown.length === 0 ? (
        <p className="mt-8 text-graphite">Nothing matches that search.</p>
      ) : (
        <ul className="mt-6 divide-y divide-rule bg-paper">
          {shown.map((d) => {
            const t = computeTotals(d);
            const st = statusOf(d);
            return (
              <li
                key={d.id}
                className="grid gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[7.5rem_1fr_auto] sm:items-center sm:px-6"
              >
                <div>
                  <div className="font-display font-bold text-emerald tabular">{d.number}</div>
                  <div className="text-xs text-graphite">{docMeta(d.type).label}</div>
                </div>
                <div className="min-w-0">
                  <Link href={`/?id=${d.id}`} className="font-semibold hover:text-emerald">
                    {d.to.name || "No client name"}
                  </Link>
                  <div className="truncate text-sm text-graphite">
                    {formatDate(d.issueDate)}
                    {d.items[0]?.description ? `, ${d.items[0].description}` : ""}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:justify-end">
                  <div className="text-right">
                    <div className="font-semibold tabular">{formatMoney(t.total, d.currency)}</div>
                    <div className={`text-xs font-semibold ${st.tone}`}>{st.label}</div>
                  </div>
                  <div className="flex flex-wrap gap-1 text-sm">
                    <Link
                      href={`/?id=${d.id}`}
                      className="rounded-full px-2.5 py-1 font-semibold text-emerald hover:bg-mist"
                    >
                      Edit
                    </Link>
                    <button onClick={() => download(d)} className="rounded-full px-2.5 py-1 hover:bg-desk">
                      PDF
                    </button>
                    {d.type === "quotation" ? (
                      <button
                        onClick={() => duplicate(d, "invoice")}
                        className="rounded-full px-2.5 py-1 hover:bg-desk"
                      >
                        Convert to invoice
                      </button>
                    ) : d.type !== "receipt" ? (
                      <button onClick={() => togglePaid(d)} className="rounded-full px-2.5 py-1 hover:bg-desk">
                        {d.status === "paid" ? "Mark unpaid" : "Mark paid"}
                      </button>
                    ) : null}
                    <button onClick={() => duplicate(d)} className="rounded-full px-2.5 py-1 hover:bg-desk">
                      Duplicate
                    </button>
                    <button
                      onClick={() => remove(d)}
                      className={`rounded-full px-2.5 py-1 ${
                        confirmId === d.id ? "bg-danger font-semibold text-white" : "text-danger hover:bg-[#fbe9ec]"
                      }`}
                    >
                      {confirmId === d.id ? "Tap again to delete" : "Delete"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

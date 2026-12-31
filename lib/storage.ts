import { defaultProfile, docMeta } from "./defaults";
import type { BusinessProfile, DocType, InvoiceDoc, Party } from "./types";

/**
 * Everything is stored in the browser (localStorage). Nothing leaves the device,
 * which is why the app needs no account, no server and no database bill.
 */
const KEYS = {
  docs: "bb.docs.v1",
  profile: "bb.profile.v1",
  clients: "bb.clients.v1",
  counters: "bb.counters.v1",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("bb-storage"));
    return true;
  } catch {
    // Quota exceeded (usually a very large logo). The caller shows a message.
    return false;
  }
}

/* ---------- documents ---------- */

export function listDocs(): InvoiceDoc[] {
  return read<InvoiceDoc[]>(KEYS.docs, []).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getDoc(id: string): InvoiceDoc | undefined {
  return listDocs().find((d) => d.id === id);
}

export function saveDoc(doc: InvoiceDoc): boolean {
  const docs = read<InvoiceDoc[]>(KEYS.docs, []);
  const next = { ...doc, updatedAt: new Date().toISOString() };
  const i = docs.findIndex((d) => d.id === doc.id);
  if (i >= 0) docs[i] = next;
  else docs.push(next);
  return write(KEYS.docs, docs);
}

export function deleteDoc(id: string): void {
  write(
    KEYS.docs,
    read<InvoiceDoc[]>(KEYS.docs, []).filter((d) => d.id !== id),
  );
}

/* ---------- business profile ---------- */

export function getProfile(): BusinessProfile {
  return { ...defaultProfile(), ...read<Partial<BusinessProfile>>(KEYS.profile, {}) };
}

export function saveProfileFromDoc(doc: InvoiceDoc): boolean {
  return write(KEYS.profile, {
    from: doc.from,
    payment: doc.payment,
    logo: doc.logo,
    signature: doc.signature,
    currency: doc.currency,
    template: doc.template,
    accent: doc.accent,
    terms: doc.terms,
  } satisfies BusinessProfile);
}

/* ---------- clients ---------- */

export function listClients(): Party[] {
  return read<Party[]>(KEYS.clients, []);
}

export function rememberClient(client: Party): void {
  if (!client.name.trim()) return;
  const clients = listClients().filter((c) => c.name.trim().toLowerCase() !== client.name.trim().toLowerCase());
  clients.unshift(client);
  write(KEYS.clients, clients.slice(0, 50));
}

/* ---------- numbering ---------- */

type Counters = Partial<Record<DocType, number>>;

/** Next number like INV-0007. Based on the highest number used so far for that type. */
export function nextNumber(type: DocType): string {
  const counters = read<Counters>(KEYS.counters, {});
  const n = (counters[type] ?? 0) + 1;
  return `${docMeta(type).prefix}-${String(n).padStart(4, "0")}`;
}

/** Call after saving so a typed custom number like INV-0042 moves the counter forward. */
export function bumpCounter(type: DocType, number: string): void {
  const counters = read<Counters>(KEYS.counters, {});
  const match = number.match(/(\d+)\s*$/);
  const n = match ? parseInt(match[1], 10) : 0;
  if (n > (counters[type] ?? 0)) {
    counters[type] = n;
    write(KEYS.counters, counters);
  }
}

/* ---------- backup ---------- */

export function exportBackup(): string {
  return JSON.stringify(
    {
      app: "Mohr",
      version: 1,
      exportedAt: new Date().toISOString(),
      docs: read(KEYS.docs, []),
      profile: read(KEYS.profile, null),
      clients: read(KEYS.clients, []),
      counters: read(KEYS.counters, {}),
    },
    null,
    2,
  );
}

export function importBackup(json: string): { docs: number } {
  const data = JSON.parse(json);
  if (!["Mohr", "BillBanao"].includes(data?.app) || !Array.isArray(data.docs)) {
    throw new Error("This file is not a Mohr backup.");
  }
  const existing = read<InvoiceDoc[]>(KEYS.docs, []);
  const byId = new Map(existing.map((d) => [d.id, d]));
  for (const d of data.docs as InvoiceDoc[]) byId.set(d.id, d);
  write(KEYS.docs, [...byId.values()]);
  if (data.profile) write(KEYS.profile, data.profile);
  if (Array.isArray(data.clients)) write(KEYS.clients, data.clients);
  if (data.counters) {
    const c = read<Counters>(KEYS.counters, {});
    for (const [k, v] of Object.entries(data.counters as Counters)) {
      c[k as DocType] = Math.max(c[k as DocType] ?? 0, v ?? 0);
    }
    write(KEYS.counters, c);
  }
  return { docs: data.docs.length };
}

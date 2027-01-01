/**
 * Counts what people do (not just visits): PDF downloads, WhatsApp shares, etc.
 * Sends only the action name and document type, never anything the user typed.
 * Works when NEXT_PUBLIC_GA_ID (Google Analytics 4) is set; otherwise does nothing.
 */
type Gtag = (command: "event", name: string, params?: Record<string, string | number>) => void;

export function track(name: string, params: Record<string, string | number> = {}) {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  try {
    gtag?.("event", name, params);
  } catch {
    // Analytics must never break the app.
  }
}

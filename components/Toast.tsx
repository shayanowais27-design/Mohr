"use client";

import { useEffect, useState } from "react";

type ToastMsg = { id: number; text: string; tone: "ok" | "error" };

/** Fire a toast from anywhere: toast("Saved"). */
export function toast(text: string, tone: "ok" | "error" = "ok") {
  window.dispatchEvent(new CustomEvent("bb-toast", { detail: { text, tone } }));
}

export function ToastHost() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    const onToast = (e: Event) => {
      const { text, tone } = (e as CustomEvent).detail;
      const id = Date.now() + Math.random();
      setItems((xs) => [...xs, { id, text, tone }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 3200);
    };
    window.addEventListener("bb-toast", onToast);
    return () => window.removeEventListener("bb-toast", onToast);
  }, []);
  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-50 lg:bottom-5 flex flex-col items-center gap-2 px-4"
    >
      {items.map((t) => (
        <div
          key={t.id}
          className={`toast pointer-events-auto rounded-full px-4 py-2 text-sm font-medium shadow-lg ${
            t.tone === "error" ? "bg-danger text-white" : "bg-ink text-white"
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

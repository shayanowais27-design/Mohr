import type { Metadata } from "next";
import { DocumentsList } from "@/components/DocumentsList";

export const metadata: Metadata = {
  title: "My documents | Mohr",
  description: "Your saved invoices, quotations and receipts. Stored only in this browser.",
  robots: { index: false, follow: true },
};

export default function DocumentsPage() {
  return <DocumentsList />;
}

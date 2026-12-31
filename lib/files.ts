import { docMeta } from "./defaults";
import type { InvoiceDoc } from "./types";

/** Shrinks an uploaded image to a PNG data URL so it fits in local storage and the PDF. */
export function imageToDataUrl(file: File, maxSide = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Choose a PNG, JPG or WebP image."));
    if (file.size > 8 * 1024 * 1024) return reject(new Error("That image is over 8 MB. Choose a smaller one."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("This image could not be read. Try a PNG or JPG."));
    };
    img.src = url;
  });
}

export function pdfFileName(doc: InvoiceDoc): string {
  const base = [docMeta(doc.type).title, doc.number, doc.to.name].filter(Boolean).join(" ");
  return (
    base
      .replace(/[^\p{L}\p{N} ._-]/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 80) + ".pdf"
  );
}

export async function renderPdfBlob(doc: InvoiceDoc): Promise<Blob> {
  const [{ pdf }, { InvoicePDF, registerFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("@/components/pdf/InvoicePDF"),
  ]);
  registerFonts(window.location.origin);
  return pdf(InvoicePDF({ doc })).toBlob();
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

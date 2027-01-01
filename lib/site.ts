/**
 * Change SITE_URL once you deploy (e.g. https://mohr-invoice.vercel.app or your own domain).
 * It is used for canonical URLs, the sitemap and structured data.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://mohr-invoice.vercel.app").replace(/\/$/, "");

export const SITE = {
  name: "Mohr",
  urdu: "مہر",
  tagline: "Free invoice, quotation and receipt maker",
  description:
    "Make a professional invoice, quotation or receipt in PKR or USD and download the PDF. Free, no sign-up, no watermark. Your data stays in your browser.",
  author: "Shayan Owais",
  github: "https://github.com/",
};

export const CURRENCIES: { code: string; label: string }[] = [
  { code: "PKR", label: "PKR — Pakistani rupee" },
  { code: "USD", label: "USD — US dollar" },
  { code: "GBP", label: "GBP — British pound" },
  { code: "EUR", label: "EUR — Euro" },
  { code: "AED", label: "AED — UAE dirham" },
  { code: "SAR", label: "SAR — Saudi riyal" },
  { code: "CAD", label: "CAD — Canadian dollar" },
  { code: "AUD", label: "AUD — Australian dollar" },
];

const CURRENCY_WORDS: Record<string, [string, string]> = {
  PKR: ["Rupees", "Paisa"],
  USD: ["US Dollars", "Cents"],
  GBP: ["Pounds", "Pence"],
  EUR: ["Euros", "Cents"],
  AED: ["Dirhams", "Fils"],
  SAR: ["Riyals", "Halalas"],
  CAD: ["Canadian Dollars", "Cents"],
  AUD: ["Australian Dollars", "Cents"],
};

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(currency === "PKR" ? "en-PK" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

/** Plain number with grouping, used inside tables where the currency is in the header. */
export function formatNumber(amount: number): string {
  return new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount);
}

export function formatDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const ONES = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function below1000(n: number): string {
  const parts: string[] = [];
  if (n >= 100) {
    parts.push(`${ONES[Math.floor(n / 100)]} Hundred`);
    n %= 100;
  }
  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ""));
  } else if (n > 0) {
    parts.push(ONES[n]);
  }
  return parts.join(" ");
}

/** South Asian grouping: thousand, lakh, crore, arab. Used for PKR. */
function wordsSouthAsian(n: number): string {
  if (n === 0) return "Zero";
  const units: [number, string][] = [
    [1_000_000_000, "Arab"],
    [10_000_000, "Crore"],
    [100_000, "Lakh"],
    [1_000, "Thousand"],
  ];
  const parts: string[] = [];
  for (const [size, name] of units) {
    if (n >= size) {
      parts.push(`${wordsSouthAsian(Math.floor(n / size))} ${name}`);
      n %= size;
    }
  }
  if (n > 0) parts.push(below1000(n));
  return parts.join(" ");
}

/** International grouping: thousand, million, billion. */
function wordsInternational(n: number): string {
  if (n === 0) return "Zero";
  const units: [number, string][] = [
    [1_000_000_000_000, "Trillion"],
    [1_000_000_000, "Billion"],
    [1_000_000, "Million"],
    [1_000, "Thousand"],
  ];
  const parts: string[] = [];
  for (const [size, name] of units) {
    if (n >= size) {
      parts.push(`${below1000(Math.floor(n / size))} ${name}`);
      n %= size;
    }
  }
  if (n > 0) parts.push(below1000(n));
  return parts.join(" ");
}

/** "Rupees One Lakh Twenty Thousand Only" — the line Pakistani clients expect on a bill. */
export function amountInWords(amount: number, currency: string): string {
  const safe = Math.max(0, Math.round(amount * 100));
  const whole = Math.floor(safe / 100);
  const fraction = safe % 100;
  const [major, minor] = CURRENCY_WORDS[currency] ?? [currency, "Cents"];
  const toWords = currency === "PKR" ? wordsSouthAsian : wordsInternational;
  let out = `${major} ${toWords(whole)}`;
  if (fraction > 0) out += ` and ${toWords(fraction)} ${minor}`;
  return `${out} Only`;
}

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn-style class combiner. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format an integer amount of paise as an INR currency string.
 * 49900 -> "₹499.00"  (or "₹499" when whole and `compact` is true).
 */
export function formatPaise(paise: number, opts?: { compact?: boolean; currency?: string }): string {
  const currency = opts?.currency ?? "INR";
  const amount = paise / 100;
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: opts?.compact && Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return formatted;
}

/** Percentage discount between an MRP and the selling price (rounded). */
export function discountPercent(pricePaise: number, mrpPaise?: number | null): number {
  if (!mrpPaise || mrpPaise <= pricePaise) return 0;
  return Math.round(((mrpPaise - pricePaise) / mrpPaise) * 100);
}

/** Stable, human-friendly order reference, e.g. "TDS-7K3QF9". */
export function generateOrderReference(seed: number = Date.now()): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let n = Math.abs(Math.floor(seed));
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += alphabet[n % alphabet.length];
    n = Math.floor(n / alphabet.length) + (i + 1) * 7;
  }
  return `TDS-${out}`;
}

export type LineItem = { quantity: number; rate: number }; // rate in cents

export function calculateTotals(
  items: LineItem[],
  taxRatePercent: number,
  discountCents: number
) {
  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.rate, 0);
  const afterDiscount = Math.max(subtotal - discountCents, 0);
  const tax = Math.round((afterDiscount * taxRatePercent) / 100);
  const total = afterDiscount + tax;
  return { subtotal, discount: subtotal - afterDiscount, tax, total };
}

export function toCents(dollars: string | number): number {
  return Math.round(Number(dollars) * 100);
}

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}
const currencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `price` may arrive as a numeric string from Postgres `numeric` columns. */
export function formatPrice(price: string | number): string {
  const value = typeof price === "string" ? Number(price) : price;
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

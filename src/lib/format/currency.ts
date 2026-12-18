const currencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `price` may arrive as a numeric string from Postgres `numeric` columns, or be NULL. */
export function formatPrice(price: string | number | null): string {
  if (price === null) return "ไม่ระบุราคา";

  const value = typeof price === "string" ? Number(price) : price;
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

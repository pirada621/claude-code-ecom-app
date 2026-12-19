const currencyFormatter = new Intl.NumberFormat("th-TH", {
  style: "currency",
  currency: "THB",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** `price` may arrive as a numeric string from Postgres `numeric` columns, or be NULL. */
export function formatPrice(price: string | number | null): string {
  if (price === null) return "ไม่ระบุราคา";

  // Number("") is 0, so blank strings must be rejected before converting.
  const value = typeof price === "string" ? (price.trim() === "" ? Number.NaN : Number(price)) : price;
  return Number.isFinite(value) ? currencyFormatter.format(value) : "ไม่ระบุราคา";
}

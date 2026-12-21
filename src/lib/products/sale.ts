type PriceValue = string | number | null;

function toNumber(value: PriceValue): number {
  if (value === null) return Number.NaN;
  if (typeof value === "string" && value.trim() === "") return Number.NaN;
  return typeof value === "string" ? Number(value) : value;
}

/**
 * Discount percentage (rounded) when `salePrice` is a valid markdown of `price`,
 * otherwise `null`. The DB constraint already guarantees `sale_price < price`,
 * but this keeps the UI from rendering nonsense if that ever drifts.
 */
export function getDiscountPercent(price: PriceValue, salePrice: PriceValue): number | null {
  const original = toNumber(price);
  const sale = toNumber(salePrice);

  if (!Number.isFinite(original) || !Number.isFinite(sale)) return null;
  if (original <= 0 || sale < 0 || sale >= original) return null;

  return Math.max(1, Math.round((1 - sale / original) * 100));
}

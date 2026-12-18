export type SortOption = "price_asc" | "price_desc";

export const SORT_OPTIONS: readonly SortOption[] = ["price_asc", "price_desc"];

export type ListingSearchParams = {
  q: string;
  categoryId: number | null;
  page: number;
  sort: SortOption | null;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const MAX_QUERY_LENGTH = 100;

/** Largest value of a Postgres `int4`; anything above it makes the query fail. */
const MAX_INT4 = 2_147_483_647;

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parsePositiveInt(value: string | undefined): number | null {
  // Plain digits only: `Number()` alone would also accept "1e3", "0x10" or " 5 ".
  if (value === undefined || !/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return parsed > 0 && parsed <= MAX_INT4 ? parsed : null;
}

function normalizeQuery(value: string | null | undefined): string {
  // Postgres text cannot hold NUL, so `?q=%00` would otherwise fail the query.
  return (value ?? "").replaceAll("\0", "").trim().slice(0, MAX_QUERY_LENGTH);
}

/** Never throws — malformed input just falls back to defaults. */
export function parseListingSearchParams(raw: RawSearchParams): ListingSearchParams {
  const q = normalizeQuery(firstValue(raw.q));
  const categoryId = parsePositiveInt(firstValue(raw.category));
  const page = parsePositiveInt(firstValue(raw.page)) ?? 1;

  const sortRaw = firstValue(raw.sort);
  const sort = SORT_OPTIONS.includes(sortRaw as SortOption) ? (sortRaw as SortOption) : null;

  return { q, categoryId, page, sort };
}

/** Validates a route param (e.g. `/products/[id]`) as a positive integer. */
export function parsePositiveIntParam(value: string | undefined): number | null {
  return parsePositiveInt(value);
}

type ListingHrefPatch = Partial<{
  q: string | null;
  categoryId: number | null;
  sort: SortOption | null;
  page: number;
}>;

/**
 * Builds a `/products` href from a base state plus a patch, applying the
 * spec's URL-state rules: changing q/category/sort resets page to 1 unless
 * page is set explicitly, and default values are omitted from the query
 * string entirely.
 */
export function buildProductsHref(base: ListingSearchParams, patch: ListingHrefPatch = {}): string {
  const next: ListingSearchParams = { ...base };
  let pageExplicit = false;

  if ("q" in patch) {
    next.q = normalizeQuery(patch.q);
  }
  if ("categoryId" in patch) {
    next.categoryId = patch.categoryId ?? null;
  }
  if ("sort" in patch) {
    next.sort = patch.sort ?? null;
  }
  if (patch.page !== undefined) {
    next.page = patch.page;
    pageExplicit = true;
  }

  if (!pageExplicit && ("q" in patch || "categoryId" in patch || "sort" in patch)) {
    next.page = 1;
  }

  const search = new URLSearchParams();
  if (next.q) search.set("q", next.q);
  if (next.categoryId) search.set("category", String(next.categoryId));
  if (next.page && next.page !== 1) search.set("page", String(next.page));
  if (next.sort) search.set("sort", next.sort);

  const qs = search.toString();
  return qs ? `/products?${qs}` : "/products";
}

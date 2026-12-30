import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabaseClient } from "@/lib/supabase/client";
import type { ListingSearchParams } from "@/lib/products/query-params";
import type {
  CategorySummary,
  ProductCategory,
  ProductColor,
  ProductDetail,
  ProductListResult,
} from "@/lib/products/types";

export const PRODUCT_PAGE_SIZE = 12 as const;

/** Wraps a Postgres/PostgREST failure so raw error details never reach the UI. */
export class ProductQueryError extends Error {
  constructor(message: string, public readonly cause: unknown) {
    super(message);
    this.name = "ProductQueryError";
  }
}

type ProductImageRow = {
  id: number;
  image_name: string;
  created_at: string | null;
};

type ProductListRow = {
  id: number;
  name: string;
  price: string | number | null;
  sale_price: string | number | null;
  product_images: ProductImageRow[] | null;
};

type ProductDetailRow = {
  id: number;
  name: string;
  description: string | null;
  price: string | number | null;
  sale_price: string | number | null;
  stock_quantity: number;
  colors: unknown;
  categories: { id: number; name: string } | null;
  product_images: ProductImageRow[] | null;
};

function mainImageName(images: ProductImageRow[] | null): string | null {
  return images?.[0]?.image_name ?? null;
}

/** `products.colors` is free-form JSON: keep only well-formed, uniquely named entries. */
function parseColors(value: unknown): ProductColor[] {
  if (!Array.isArray(value)) return [];

  const colors = new Map<string, ProductColor>();
  for (const entry of value) {
    const { name, hex } = (entry ?? {}) as Record<string, unknown>;
    if (typeof name !== "string" || name.trim() === "") continue;
    if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) continue;
    colors.set(name, { name, hex });
  }
  return [...colors.values()];
}

/**
 * `ILIKE` pattern matching `q` as a literal substring: `%`, `_` and `\` typed by
 * the visitor are escaped. PostgREST also reads `*` as `%` and offers no escape
 * for it, so it is narrowed to the single-character wildcard.
 */
function containsPattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, "\\$&").replaceAll("*", "_")}%`;
}

/**
 * PostgREST `or` filter for a search: `q` matches the product name, its tags
 * (synonyms and Thai spellings such as "ไอโฟน"), or the name of its category.
 */
async function searchFilter(q: string, client: SupabaseClient): Promise<string> {
  const pattern = containsPattern(q);
  const { data, error } = await client.from("categories").select("id").ilike("name", pattern);

  if (error) {
    throw new ProductQueryError("Failed to search categories", error);
  }

  // Quoted so that commas and parentheses typed by the visitor stay literal.
  const quoted = `"${pattern.replace(/[\\"]/g, "\\$&")}"`;
  const textFilter = `name.ilike.${quoted},tags.ilike.${quoted}`;
  const ids = (data ?? []).map((category) => category.id);
  return ids.length > 0 ? `${textFilter},category_id.in.(${ids.join(",")})` : textFilter;
}

/** PostgREST error code for an offset beyond the last row a filter can match. */
const RANGE_NOT_SATISFIABLE = "PGRST103";

export type ListingOptions = {
  /** Only products with a `sale_price` (the /collections/sale listing). */
  onSaleOnly?: boolean;
  /** Newest products first, ignoring `params.sort` (the /collections/new listing). */
  newestFirst?: boolean;
};

async function countProducts(
  params: Pick<ListingSearchParams, "q" | "categoryId">,
  client: SupabaseClient,
  options: ListingOptions
): Promise<number> {
  let query = client.from("products").select("id", { count: "exact", head: true });

  if (options.onSaleOnly) {
    query = query.not("sale_price", "is", null);
  }
  if (params.q) {
    query = query.or(await searchFilter(params.q, client));
  }
  if (params.categoryId) {
    query = query.eq("category_id", params.categoryId);
  }

  const { count, error } = await query;

  if (error) {
    throw new ProductQueryError("Failed to count products", error);
  }
  return count ?? 0;
}

export async function getProductListing(
  params: ListingSearchParams,
  client: SupabaseClient = getSupabaseClient(),
  options: ListingOptions = {}
): Promise<ProductListResult> {
  const page = params.page;
  const from = (page - 1) * PRODUCT_PAGE_SIZE;
  const to = from + PRODUCT_PAGE_SIZE - 1;

  let query = client
    .from("products")
    .select("id, name, price, sale_price, product_images(id, image_name, created_at)", { count: "exact" })
    .order("created_at", { foreignTable: "product_images", ascending: true, nullsFirst: false })
    .order("id", { foreignTable: "product_images", ascending: true })
    .limit(1, { foreignTable: "product_images" });

  if (options.onSaleOnly) {
    query = query.not("sale_price", "is", null);
  }
  if (params.q) {
    query = query.or(await searchFilter(params.q, client));
  }
  if (params.categoryId) {
    query = query.eq("category_id", params.categoryId);
  }

  if (options.newestFirst) {
    query = query.order("created_at", { ascending: false }).order("id", { ascending: false });
  } else if (params.sort === "price_asc") {
    query = query.order("price", { ascending: true, nullsFirst: false }).order("id", { ascending: true });
  } else if (params.sort === "price_desc") {
    // Postgres puts NULLs first on DESC, which would rank unpriced products highest.
    query = query.order("price", { ascending: false, nullsFirst: false }).order("id", { ascending: true });
  } else {
    query = query.order("id", { ascending: true });
  }

  const { data, count, error } = await query.range(from, to);

  if (error) {
    // A page beyond the last available one is a normal empty-state case, not
    // a failure — fall back to a plain count so the UI can offer a way back
    // to page 1 instead of showing a generic error.
    if (error.code === RANGE_NOT_SATISFIABLE) {
      const totalItems = await countProducts(params, client, options);
      return {
        items: [],
        totalItems,
        page,
        pageSize: PRODUCT_PAGE_SIZE,
        totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / PRODUCT_PAGE_SIZE),
      };
    }
    throw new ProductQueryError("Failed to load product listing", error);
  }

  const rows = (data ?? []) as unknown as ProductListRow[];
  const totalItems = count ?? 0;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / PRODUCT_PAGE_SIZE);

  return {
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      price: row.price,
      salePrice: row.sale_price,
      mainImageName: mainImageName(row.product_images),
    })),
    totalItems,
    page,
    pageSize: PRODUCT_PAGE_SIZE,
    totalPages,
  };
}

export async function getCategories(
  client: SupabaseClient = getSupabaseClient()
): Promise<ProductCategory[]> {
  const { data, error } = await client.from("categories").select("id, name").order("id", { ascending: true });

  if (error) {
    throw new ProductQueryError("Failed to load categories", error);
  }

  return (data ?? []) as ProductCategory[];
}

export async function getCategory(
  id: number,
  client: SupabaseClient = getSupabaseClient()
): Promise<ProductCategory | null> {
  const { data, error } = await client.from("categories").select("id, name").eq("id", id).maybeSingle();

  if (error) {
    throw new ProductQueryError("Failed to load category", error);
  }

  return (data as ProductCategory | null) ?? null;
}

type CategorySummaryRow = {
  id: number;
  name: string;
  total: Array<{ count: number }> | null;
  first: Array<{ product_images: ProductImageRow[] | null }> | null;
};

/** Categories with their product count and a representative image (for tiles). */
export async function getCategorySummaries(
  client: SupabaseClient = getSupabaseClient()
): Promise<CategorySummary[]> {
  const { data, error } = await client
    .from("categories")
    .select("id, name, total:products(count), first:products(product_images(id, image_name, created_at))")
    .order("id", { ascending: true })
    .order("id", { foreignTable: "first", ascending: true })
    .limit(1, { foreignTable: "first" });

  if (error) {
    throw new ProductQueryError("Failed to load category summaries", error);
  }

  return ((data ?? []) as unknown as CategorySummaryRow[]).map((row) => {
    const images = [...(row.first?.[0]?.product_images ?? [])].sort(
      (a, b) => (a.created_at ?? "").localeCompare(b.created_at ?? "") || a.id - b.id
    );

    return {
      id: row.id,
      name: row.name,
      productCount: row.total?.[0]?.count ?? 0,
      imageName: mainImageName(images),
    };
  });
}

export async function getProductDetail(
  id: number,
  client: SupabaseClient = getSupabaseClient()
): Promise<ProductDetail | null> {
  const { data, error } = await client
    .from("products")
    .select(
      "id, name, description, price, sale_price, stock_quantity, colors, categories(id, name), product_images(id, image_name, created_at)"
    )
    .order("created_at", { foreignTable: "product_images", ascending: true, nullsFirst: false })
    .order("id", { foreignTable: "product_images", ascending: true })
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new ProductQueryError("Failed to load product detail", error);
  }
  if (!data) return null;

  const row = data as unknown as ProductDetailRow;

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    salePrice: row.sale_price,
    stockQuantity: row.stock_quantity,
    colors: parseColors(row.colors),
    category: row.categories ? { id: row.categories.id, name: row.categories.name } : null,
    images: (row.product_images ?? []).map((image) => ({
      id: image.id,
      imageName: image.image_name,
      createdAt: image.created_at,
    })),
  };
}

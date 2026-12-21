---
type: workflow
title: Product Listing, Search, Filter, Sort and Pagination
description: End-to-end flow of /products, covering URL state parsing and href building, the single Supabase query with search escaping, category filter, sort and null ordering, range pagination and the out-of-range fallback, empty-state selection, and loading and error boundaries.
tags: [products, listing, search, pagination, supabase, url-state]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-d12b7e9b7c3bcfff12dacbad
    resource: repo://src/app/products/(listing)/loading.tsx
  - id: openwiki-source-3fd5c01ef7284822794be3fe
    resource: repo://src/app/products/error.tsx
  - id: openwiki-source-5c6e01f309d88ad8cf9b3162
    resource: repo://src/components/products/empty-state.tsx
  - id: openwiki-source-48c8d5f0b9d87c8646d0a105
    resource: repo://src/components/products/pagination.tsx
  - id: openwiki-source-b144e4737ec9229164c6723e
    resource: repo://src/components/products/product-search-form.tsx
  - id: openwiki-source-5b931efa1a94baa30b880b1d
    resource: repo://src/lib/products/data.ts
  - id: openwiki-source-e68bdab72177513ac86d8008
    resource: repo://src/lib/products/query-params.ts
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Product Listing, Search, Filter, Sort and Pagination

The `/products` page is driven entirely by URL query parameters, so every state is linkable and works without client-side state. The page is a server component that parses the URL, runs one query, and renders plain links for filters, sort and pages.

## Flow

1. **Parse the URL.** `parseListingSearchParams()` in `src/lib/products/query-params.ts` turns the raw `searchParams` into `{ q, categoryId, page, sort }`. It never throws, and bad input falls back to defaults:
   - `q` has NUL characters removed (Postgres text cannot hold them), is trimmed, and is capped at 100 characters.
   - `category` and `page` must be digit-only strings in `1..2147483647`. This rejects `1e3`, `0x10` and padded values that a bare `Number()` would accept. `page` defaults to 1.
   - `sort` must be `price_asc` or `price_desc`, otherwise it is null. Repeated parameters use the first value.
2. **Fetch.** `src/app/products/(listing)/page.tsx` calls `getCategories()` and `getProductListing(current)` in parallel.
3. **Decide what to show.** `resolveListingEmptyReason()` in `components/products/empty-state.tsx` maps results to one of five reasons, or null: `no-products`, `no-search-results`, `no-category-results`, `no-combined-results`, `page-out-of-range`. When there are items but `page > totalPages`, the reason is out-of-range. When there are none, search and category together give `no-combined-results`, search alone gives `no-search-results`, category alone gives `no-category-results`, and no filters gives `no-products`. Each reason has a Thai message and a link that undoes the offending filter, for example clearing `q` or returning to page 1.
4. **Render.** Otherwise a 2, 3 or 4 column grid of `ProductCard`s is shown, plus `ProductPagination`.

## The query

`getProductListing()` in `src/lib/products/data.ts` makes one request to `products`, selecting `id, name, price` and an embedded `product_images` list, with `count: "exact"`. The embedded list is ordered by `created_at` ascending (nulls last) then `id`, and limited to 1, so each product's main image is its oldest image. The page size is the constant `PRODUCT_PAGE_SIZE = 12`, and the request uses `.range(from, to)` with `from = (page - 1) * 12`.

- **Search** uses `ilike` on `name` with a pattern from `containsPattern()`. It escapes `\`, `%` and `_` so visitor input is matched as a literal substring. PostgREST also treats `*` as `%` and offers no escape, so `*` is rewritten to the single-character wildcard `_` instead.
- **Category** adds `eq("category_id", id)`.
- **Sort** is `price` ascending or descending with `nullsFirst: false`, always followed by `id` ascending as a tiebreaker. The descending case sets it explicitly, because Postgres would otherwise rank unpriced products first on DESC. With no sort, results are ordered by `id`.
- **Totals** come from the same response: `totalPages = ceil(totalItems / 12)`, or 0 when empty.
- **Result shape** is `ProductListResult` in `types.ts`. Items hold `id`, `name`, `price` (a string or number, since Postgres `numeric` can arrive as a string, or null) and `mainImageName`.

### Out-of-range pages

Requesting an offset beyond the last match makes PostgREST return error `PGRST103`. The function catches exactly that code, runs a `head: true` count query with the same search and category filters, and returns an empty item list with the true totals. The page then shows the `page-out-of-range` empty state with a link back to page 1, rather than the error boundary. Every other error becomes a `ProductQueryError` ("Failed to load product listing") with the original kept as `cause`, so raw database text never reaches the UI.

## URL state and controls

`buildProductsHref(base, patch)` is the only place hrefs are constructed. It applies a patch to the current state, then writes only non-default values (empty `q`, null category, page 1, null sort are omitted). Changing `q`, category or sort resets the page to 1 unless the patch sets the page explicitly. The patched `q` is normalized the same way as parsed input.

- `CategoryFilter` and `SortControl` are server-rendered `<nav>` link groups with `aria-current` on the selected option. The category filter adds an "ทั้งหมด" (all) option, and it renders nothing when there are no categories. Sort offers default, price ascending and price descending.
- `ProductPagination` renders nothing for one page or fewer. Its previous and next controls are links, and at the ends they become a `role="link"` span with `aria-disabled`, since a bare span would be ignored by assistive tech.
- `ProductSearchForm` is the only client component here. It intercepts submit and calls `router.push(buildProductsHref(current, { q }))`. A native GET submit would leave an empty `?q=` behind. The form keeps `action="/products"` as a no-JavaScript fallback.

## Loading and error boundaries

- `(listing)/loading.tsx` renders a skeleton with 12 placeholder cards matching the grid.
- `products/error.tsx` is a client error boundary shared by listing and detail. It shows a Thai message and a retry button that calls `unstable_retry`, which refetches data. The code comment notes that `reset` would only re-render, so a failed server query needs the retry.

## Gotchas

- The empty-state decision table is labelled FR-08 in the code, which refers to the public-storefront spec under `specs/`.
- The listing and the detail page share the image ordering rule, so a card's thumbnail matches the first gallery image. See [product detail](product-detail.md).
- Tests assert the exact PostgREST parameters. See [test suite](../testing/test-suite.md).

## Related pages

- [Supabase](../integrations/supabase.md) for the schema and RLS behind the anon reads
- [Product detail](product-detail.md)
- [Application structure](../architecture/app-structure.md)

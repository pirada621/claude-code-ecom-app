---
type: workflow
title: Product Detail Page, Images and Price Formatting
description: How /products/[id] validates the route id, loads a product with its category and ordered images, returns 404 when absent, resolves image names to static URLs with a placeholder, and formats prices including missing or invalid values.
tags: [products, detail-page, images, pricing, notFound]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-7db58bc32a5fac6573cf6b53
    resource: repo://src/app/products/%5Bid%5D/page.tsx
  - id: openwiki-source-aa713185d32db88e247e01a3
    resource: repo://src/lib/format/currency.ts
  - id: openwiki-source-5b931efa1a94baa30b880b1d
    resource: repo://src/lib/products/data.ts
  - id: openwiki-source-159c7ddcae92cfa2bde9e76c
    resource: repo://src/lib/products/image.ts
  - id: openwiki-source-e68bdab72177513ac86d8008
    resource: repo://src/lib/products/query-params.ts
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Product Detail Page, Images and Price Formatting

`src/app/products/[id]/page.tsx` is an async server component. It renders one product from Supabase, and shares its image and price helpers with the listing cards.

## Request flow

1. **Parse the id.** `parsePositiveIntParam()` (in `src/lib/products/query-params.ts`) accepts digits only, greater than 0 and no larger than the Postgres `int4` maximum. Anything else, such as `abc`, `1e3`, `0` or an overflowing number, calls `notFound()` before any query runs.
2. **Load the product.** `getProductDetail(id)` in `src/lib/products/data.ts` selects the product with its `categories(id, name)` relation and `product_images`, ordering images by `created_at` ascending (nulls last) and then `id`, so the gallery order is deterministic. It uses `.maybeSingle()`, so a missing row yields `null` instead of an error.
3. **404 on absence.** A `null` result calls `notFound()`, which renders `src/app/not-found.tsx`.
4. **Failures.** A database error throws `ProductQueryError`. The page does not catch it, so `src/app/products/error.tsx` handles it with a retry button. See [product listing](product-listing.md) for that boundary.
5. **Metadata.** `generateMetadata` repeats the id parse and the query, and sets the tab title to the product name, or "ไม่พบสินค้า" if it is not found. The title goes through the layout's `%s · CodingThailand` template. The query therefore runs twice per request, once for metadata and once for the page body.

## Rendering

- Every image becomes a square tile. The first gets `loading="eager"` and `fetchPriority="high"`, and the rest are lazy. With no images, a single placeholder tile with alt text "ไม่มีรูปสินค้า" is shown.
- The category name, when present, appears above the title. The description is optional and the price is shown in the monospace face.

## Image URL resolution

`resolveProductImageUrl()` in `src/lib/products/image.ts` is the single place where `product_images.image_name` becomes a URL. A missing name returns `/product-image/nopic.png`. Otherwise it returns `/product-image/<encoded name>`. Images are static files in `public/product-image/`, and the database stores only file names. Components must call this helper and never build the path themselves. The listing's `ProductCard` uses the same helper with the first image's name, and the alt text falls back to "ไม่มีรูปสินค้า" when there is none.

The `next.config.ts` remote image allowlist covers only Picsum, used by mock content. Product photos are same-origin, so they need no entry there.

## Price formatting

`formatPrice()` in `src/lib/format/currency.ts` uses an `Intl.NumberFormat` for `th-TH` with THB and exactly two fraction digits. Postgres `numeric` columns may arrive as strings through PostgREST, so it accepts `string | number | null`:

- `null` becomes "ไม่ระบุราคา" ("price not specified"). This matches the nullable `products.price` column; see [Supabase](../integrations/supabase.md).
- A blank or whitespace string is rejected explicitly, because `Number("")` is 0 and would otherwise display as a free product.
- A non-finite value after conversion also gives "ไม่ระบุราคา".
- A real price of 0 is formatted normally.

## Related pages

- [Product listing](product-listing.md)
- [Supabase](../integrations/supabase.md)
- [Test suite](../testing/test-suite.md): `format-and-image.test.ts` and `products-pages.test.tsx` cover these helpers and the 404 and placeholder cases

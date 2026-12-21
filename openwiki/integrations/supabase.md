---
type: integration
title: Supabase Data Layer, Schema and Access Control
description: The shared anon Supabase client, the ecommerce Postgres schema and its migrations, RLS policies and grants, the create_order function, and which parts the storefront actually uses today.
tags: [supabase, postgres, rls, schema, data-layer]
verified:
  - by: openwiki/0.10.1
    at: 2026-12-20T15:51:04.182Z
sources:
  - id: openwiki-source-5b931efa1a94baa30b880b1d
    resource: repo://src/lib/products/data.ts
  - id: openwiki-source-912a05cb2ad8b6d48298f0c4
    resource: repo://src/lib/supabase/client.ts
  - id: openwiki-source-b718d7d2166112b7d56cf79e
    resource: repo://supabase/migrations/20261217154448_init_ecommerce_schema.sql
  - id: openwiki-source-23e532e55b86d0b6a7a1d982
    resource: repo://supabase/migrations/20261217154531_explicit_table_grants.sql
generated: { by: "claude-code", at: "2026-12-20T15:51:04.182Z" }
---

# Supabase Data Layer, Schema and Access Control

Supabase hosts the product catalog and the full ecommerce schema. Today the app only reads the catalog, through one anonymous client. The rest of the schema (customers, orders, admin access) is defined in migrations but has no UI or server code that touches it.

## The client

`src/lib/supabase/client.ts` exports `getSupabaseClient()`, a lazily created, module-cached `@supabase/supabase-js` client built from `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

- It throws `Supabase environment variables are not configured` if either variable is missing. This surfaces at first query time, not at import.
- It is created with `persistSession: false`. There is no auth flow, so the client never holds a user session.
- Only `src/lib/products/data.ts` imports it. Each data function takes an optional `client` parameter defaulting to `getSupabaseClient()`, so tests can pass a fake (see [test suite](../testing/test-suite.md)).

The anon key is safe to expose because access is enforced in the database, as the next sections describe.

## Schema

Defined in `supabase/migrations/20261217154448_init_ecommerce_schema.sql` (design source: `specs/db-spec.md` and the ER diagram in `specs/`).

| Table | Notes |
|---|---|
| `categories` | `name` is unique |
| `products` | `price numeric(12,2)` is **nullable** with `check (price >= 0)`; `stock_quantity >= 0`; `category_id` is `on delete set null` |
| `product_images` | `image_name` is a file name under `public/product-image/`; rows cascade-delete with the product |
| `customers` | One row per `auth.users` row (`user_id` unique); only `name`, `address`, `phone` are client-editable |
| `orders` | `order_status` enum: pending, paid, shipped, delivered, cancelled |
| `order_items` | Price is a snapshot at order time; unique per (order, product); `product_id` is `on delete restrict` |
| `admins` | Membership list for admin checks; no client access at all |

Foreign keys are indexed. `updated_at` is maintained by a `private.set_updated_at` trigger on categories, products, customers and orders.

The nullable price is the reason the UI shows a "no price" label. See [product detail](../workflows/product-detail.md).

## Private schema, functions and triggers

Helper logic lives in a `private` schema that is not exposed through the Data API:

- `private.is_admin()` is `security definer`, and returns whether `auth.uid()` is in `admins`. It is executable only by `authenticated`.
- `private.handle_new_user()` is an `after insert` trigger on `auth.users`. It creates an empty `customers` row and backfills existing users.
- `private.guard_order_status()` makes `cancelled` a terminal state.
- `private.restore_stock_on_cancel()` returns stock when an order moves to cancelled.
- `public.create_order(p_items jsonb)` is the **only** client path to create an order. It requires an authenticated caller with a customer row. It validates a non-empty array of `{productId, quantity}` with no duplicates, locks the products in id order to prevent overselling, rejects missing products, NULL prices and insufficient stock, then inserts the order and items at current prices and decrements stock. Nothing in `src/` calls it yet.

## Access control

Row Level Security is enabled on every table, and the grants are layered on top as defence in depth:

- **Catalog** (`categories`, `products`, `product_images`): `select` is open to `anon` and `authenticated`. Insert, update and delete require an authenticated admin through `private.is_admin()` in the policy.
- **Customers**: an owner, or an admin, can read. An owner can update only their own `name`, `address` and `phone` columns.
- **Orders and items**: an owner or admin can read. Orders can only be changed by an admin, and only the `status` column. Clients cannot insert into orders or order items directly.
- **Admins**: RLS is on with no policies, and privileges are revoked, so only `service_role` or the dashboard can manage it.

The second migration, `20261217154531_explicit_table_grants.sql`, exists because the project does not auto-grant table privileges to `anon` or `authenticated`. It revokes everything on the seven tables and re-grants exactly what the policies expect. This also removes `TRUNCATE`, `REFERENCES` and `TRIGGER`, which RLS does not govern.

## Operational notes

- Migrations live in `supabase/migrations/` and are applied to the hosted project. `.mcp.json` points Claude Code at a Supabase MCP server for that project.
- Adding a column or table the storefront reads means three changes: a migration, a matching row type in `src/lib/products/data.ts`, and a grant/policy if it is not catalog data.
- Raw database errors are never shown to visitors: `data.ts` wraps them in `ProductQueryError`. See [product listing](../workflows/product-listing.md).

## Related pages

- [product listing](../workflows/product-listing.md) for how queries are built
- [configuration](../operations/configuration.md) for environment variables

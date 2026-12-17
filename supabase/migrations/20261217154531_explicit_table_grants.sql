-- =============================================================================
-- Explicit table grants
-- This project does not auto-grant table privileges to anon/authenticated, and
-- leaves TRUNCATE/REFERENCES/TRIGGER (which RLS does not control). Reset to a
-- clean slate, then grant exactly what the RLS policies in
-- 20261217154448_init_ecommerce_schema.sql expect.
-- =============================================================================

revoke all on
  public.categories, public.products, public.product_images,
  public.customers, public.orders, public.order_items, public.admins
from anon, authenticated;

-- Catalog: public read, admin write (admin = authenticated + private.is_admin() via RLS)
grant select on public.categories, public.products, public.product_images to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_images to authenticated;

-- Private data: authenticated read (RLS narrows to own rows / admin)
grant select on public.customers, public.orders, public.order_items to authenticated;

-- Column-level writes
grant update (name, address, phone) on public.customers to authenticated;
grant update (status) on public.orders to authenticated;

-- public.admins: no client access (service_role / dashboard only)

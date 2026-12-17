-- =============================================================================
-- Init ecommerce schema
-- Spec: specs/db-spec.md  |  ER: specs/ER-Diagram-ecommerce.png
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. Private schema (not exposed through the Data API) + enum
-- -----------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create type public.order_status as enum (
  'pending',
  'paid',
  'shipped',
  'delivered',
  'cancelled'
);

-- -----------------------------------------------------------------------------
-- 1. Tables
-- -----------------------------------------------------------------------------
create table public.categories (
  id         int generated always as identity primary key,
  name       varchar not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id             int generated always as identity primary key,
  name           varchar not null,
  description    text,
  price          numeric(12, 2) check (price >= 0),      -- nullable per ER; create_order rejects NULL price
  category_id    int references public.categories (id) on delete set null,
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.product_images (
  id         int generated always as identity primary key,
  product_id int not null references public.products (id) on delete cascade,
  image_name text not null,                               -- file under public/product-image/
  created_at timestamptz not null default now()
);

create table public.customers (
  id         int generated always as identity primary key,
  user_id    uuid not null unique references auth.users (id) on delete cascade,
  name       varchar,
  address    varchar,
  phone      varchar,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id           int generated always as identity primary key,
  ordered_at   timestamptz not null default now(),
  customer_id  int references public.customers (id) on delete set null,
  status       public.order_status not null default 'pending',
  total_amount numeric(12, 2) check (total_amount >= 0),
  updated_at   timestamptz not null default now()
);

create table public.order_items (
  id         int generated always as identity primary key,
  order_id   int not null references public.orders (id) on delete cascade,
  product_id int not null references public.products (id) on delete restrict,
  quantity   int not null check (quantity > 0),
  price      numeric(12, 2) not null check (price >= 0),  -- snapshot at order time
  unique (order_id, product_id)
);

create table public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Indexes on foreign keys (order_items.order_id is covered by the unique key)
-- -----------------------------------------------------------------------------
create index products_category_id_idx      on public.products (category_id);
create index product_images_product_id_idx on public.product_images (product_id);
create index orders_customer_id_idx        on public.orders (customer_id);
create index order_items_product_id_idx    on public.order_items (product_id);

-- -----------------------------------------------------------------------------
-- 3. Helper functions & triggers
-- -----------------------------------------------------------------------------
create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger categories_set_updated_at before update on public.categories
  for each row execute function private.set_updated_at();
create trigger products_set_updated_at before update on public.products
  for each row execute function private.set_updated_at();
create trigger customers_set_updated_at before update on public.customers
  for each row execute function private.set_updated_at();
create trigger orders_set_updated_at before update on public.orders
  for each row execute function private.set_updated_at();

-- is_admin(): true when the calling user is listed in public.admins.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- Create an (empty) customers row for every new auth user.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.customers (user_id, name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'name', ''))
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Backfill users that already exist.
insert into public.customers (user_id)
select id from auth.users
on conflict (user_id) do nothing;

-- A cancelled order is final (stock was already restored).
create function private.guard_order_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'order % is cancelled and cannot change status', old.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger orders_guard_status
  before update of status on public.orders
  for each row execute function private.guard_order_status();

-- Put stock back when an order becomes cancelled.
create function private.restore_stock_on_cancel()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.products p
  set stock_quantity = p.stock_quantity + oi.quantity
  from public.order_items oi
  where oi.order_id = new.id
    and p.id = oi.product_id;
  return new;
end;
$$;

revoke execute on function private.restore_stock_on_cancel() from public, anon, authenticated;

create trigger orders_restore_stock_on_cancel
  after update of status on public.orders
  for each row
  when (new.status = 'cancelled' and old.status <> 'cancelled')
  execute function private.restore_stock_on_cancel();

-- -----------------------------------------------------------------------------
-- 4. create_order(p_items) -- the only way a client creates an order
--    p_items: [{"productId": 1, "quantity": 2}, ...]  -> returns orders.id
-- -----------------------------------------------------------------------------
create function public.create_order(p_items jsonb)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid         uuid := (select auth.uid());
  v_customer_id int;
  v_order_id    int;
  v_total       numeric(12, 2);
  v_count       int;
  v_distinct    int;
  v_invalid     boolean;
  v_found       int;
  v_bad_product int;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  select id into v_customer_id from public.customers where user_id = v_uid;
  if v_customer_id is null then
    raise exception 'customer profile not found' using errcode = 'P0002';
  end if;

  if p_items is null
     or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception 'p_items must be a non-empty array' using errcode = '22023';
  end if;

  select count(*),
         count(distinct x."productId"),
         coalesce(bool_or(x."productId" is null or x.quantity is null or x.quantity <= 0), false)
    into v_count, v_distinct, v_invalid
    from jsonb_to_recordset(p_items) as x("productId" int, quantity int);

  if v_invalid then
    raise exception 'each item needs productId and quantity > 0' using errcode = '22023';
  end if;
  if v_count <> v_distinct then
    raise exception 'duplicate productId in p_items' using errcode = '22023';
  end if;

  -- Lock the products in id order (prevents oversell and deadlocks).
  perform 1
    from public.products p
   where p.id in (select x."productId" from jsonb_to_recordset(p_items) as x("productId" int, quantity int))
   order by p.id
     for update;

  select count(*) into v_found
    from public.products p
    join jsonb_to_recordset(p_items) as x("productId" int, quantity int) on x."productId" = p.id;
  if v_found <> v_count then
    raise exception 'product not found' using errcode = 'P0002';
  end if;

  select p.id into v_bad_product
    from public.products p
    join jsonb_to_recordset(p_items) as x("productId" int, quantity int) on x."productId" = p.id
   where p.price is null
   limit 1;
  if found then
    raise exception 'product % has no price', v_bad_product using errcode = 'check_violation';
  end if;

  select p.id into v_bad_product
    from public.products p
    join jsonb_to_recordset(p_items) as x("productId" int, quantity int) on x."productId" = p.id
   where p.stock_quantity < x.quantity
   limit 1;
  if found then
    raise exception 'insufficient stock for product %', v_bad_product using errcode = 'check_violation';
  end if;

  select sum(p.price * x.quantity) into v_total
    from public.products p
    join jsonb_to_recordset(p_items) as x("productId" int, quantity int) on x."productId" = p.id;

  insert into public.orders (customer_id, status, total_amount)
  values (v_customer_id, 'pending', v_total)
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, quantity, price)
  select v_order_id, p.id, x.quantity, p.price
    from public.products p
    join jsonb_to_recordset(p_items) as x("productId" int, quantity int) on x."productId" = p.id;

  update public.products p
     set stock_quantity = p.stock_quantity - x.quantity
    from jsonb_to_recordset(p_items) as x("productId" int, quantity int)
   where p.id = x."productId";

  return v_order_id;
end;
$$;

revoke execute on function public.create_order(jsonb) from public, anon;
grant execute on function public.create_order(jsonb) to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Privileges (defence in depth on top of RLS)
-- -----------------------------------------------------------------------------
-- Catalog: anon is read-only.
revoke insert, update, delete on public.categories, public.products, public.product_images from anon;

-- Private data: anon gets nothing.
revoke all on public.customers, public.orders, public.order_items, public.admins from anon;

-- admins: managed only with service_role / dashboard.
revoke all on public.admins from authenticated;

-- customers: clients can only edit their own profile fields.
revoke insert, update, delete on public.customers from authenticated;
grant update (name, address, phone) on public.customers to authenticated;

-- orders / order_items: writes go through create_order(); admins may change status only.
revoke insert, update, delete on public.orders from authenticated;
grant update (status) on public.orders to authenticated;
revoke insert, update, delete on public.order_items from authenticated;

-- -----------------------------------------------------------------------------
-- 6. Row Level Security
-- -----------------------------------------------------------------------------
alter table public.categories     enable row level security;
alter table public.products       enable row level security;
alter table public.product_images enable row level security;
alter table public.customers      enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;
alter table public.admins         enable row level security;  -- no policies: no client access

-- Catalog tables: public read, admin write
create policy categories_select on public.categories
  for select to anon, authenticated using (true);
create policy categories_insert on public.categories
  for insert to authenticated with check ((select private.is_admin()));
create policy categories_update on public.categories
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy categories_delete on public.categories
  for delete to authenticated using ((select private.is_admin()));

create policy products_select on public.products
  for select to anon, authenticated using (true);
create policy products_insert on public.products
  for insert to authenticated with check ((select private.is_admin()));
create policy products_update on public.products
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy products_delete on public.products
  for delete to authenticated using ((select private.is_admin()));

create policy product_images_select on public.product_images
  for select to anon, authenticated using (true);
create policy product_images_insert on public.product_images
  for insert to authenticated with check ((select private.is_admin()));
create policy product_images_update on public.product_images
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy product_images_delete on public.product_images
  for delete to authenticated using ((select private.is_admin()));

-- customers: owner (or admin) reads; owner updates own profile
create policy customers_select on public.customers
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy customers_update_own on public.customers
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- orders: owner (or admin) reads; only admin changes status
create policy orders_select on public.orders
  for select to authenticated
  using (
    (select private.is_admin())
    or customer_id in (select c.id from public.customers c where c.user_id = (select auth.uid()))
  );
create policy orders_update_admin on public.orders
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- order_items: visible when the parent order is visible (orders RLS applies to the subquery)
create policy order_items_select on public.order_items
  for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_items.order_id));

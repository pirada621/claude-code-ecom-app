-- =============================================
-- Sample Data for E-Commerce Database
-- Matches specs/db-spec.md (schema from supabase/migrations/)
-- Re-runnable: every block skips rows that already exist.
-- Run as postgres / service_role (SQL editor or MCP) -- RLS is bypassed.
-- =============================================

-- 0. auth users + admin
--    admin:  a0000000-0000-4000-8000-000000000001  admin@example.com
--    user:   a0000000-0000-4000-8000-000000000002  user@example.com   (ลูกค้าทั่วไป)
--
--    ตั้งรหัสผ่านด้านล่างก่อนรัน (อย่า commit รหัสผ่านจริงลง git)
--    ถ้า user มีอยู่แล้วจะข้ามการสร้างและไม่ต้องตั้งรหัสผ่าน
--    สิทธิ์ admin ในแอปมาจากตาราง public.admins (ไม่ใช่ app_metadata)
--    trigger private.handle_new_user() จะสร้างแถว public.customers ให้ทุก user อัตโนมัติ
do $$
declare
  v_admin_id       uuid := 'a0000000-0000-4000-8000-000000000001';
  v_user_id        uuid := 'a0000000-0000-4000-8000-000000000002';
  v_admin_password text := 'CHANGE_ME';
  v_user_password  text := 'CHANGE_ME';
  r                record;
begin
  for r in
    select * from (values
      (v_admin_id, 'admin@example.com', v_admin_password, 'Admin'),
      (v_user_id,  'user@example.com',  v_user_password,  'สมชาย ใจดี')
    ) as t(id, email, pw, name)
  loop
    if exists (select 1 from auth.users where id = r.id or email = r.email) then
      continue;
    end if;
    if r.pw = 'CHANGE_ME' then
      raise exception 'Set a real password for % before running this seed', r.email;
    end if;

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated',
      r.email, extensions.crypt(r.pw, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('name', r.name, 'email_verified', true),
      now(), now(), '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), r.id, r.id::text, 'email',
      jsonb_build_object('sub', r.id::text, 'email', r.email, 'email_verified', true),
      now(), now(), now()
    );
  end loop;
end $$;

insert into public.admins (user_id)
values ('a0000000-0000-4000-8000-000000000001')
on conflict (user_id) do nothing;

-- 1. categories (name is UNIQUE)
insert into public.categories (name) values
('สมาร์ทโฟน'),
('แล็ปท็อป'),
('หูฟัง'),
('แท็บเล็ต'),
('อุปกรณ์เสริม')
on conflict (name) do nothing;

-- 2. products
-- category_id หาจากชื่อหมวด (identity id ไม่ได้เริ่มที่ 1 เสมอไป)
-- stock_quantity เป็นสต็อกคงเหลือ: order ตัวอย่างข้างล่างถูก insert ตรงๆ ไม่ได้ผ่าน create_order จึงไม่ได้หักสต็อก
insert into public.products (name, description, price, category_id, stock_quantity)
select v.name, v.description, v.price, c.id, v.stock_quantity
from (values
  ('iPhone 16 Pro',      'สมาร์ทโฟน Apple จอ 6.3 นิ้ว ชิป A18 Pro',                     45900.00, 'สมาร์ทโฟน', 50),
  ('Samsung Galaxy S25', 'สมาร์ทโฟน Samsung จอ 6.2 นิ้ว ชิป Snapdragon 8 Elite',        32900.00, 'สมาร์ทโฟน', 40),
  ('MacBook Air M3',     'แล็ปท็อป Apple จอ 15 นิ้ว RAM 16GB SSD 512GB',                44900.00, 'แล็ปท็อป',  25),
  ('AirPods Pro 2',      'หูฟังไร้สาย Apple ตัดเสียงรบกวน USB-C',                        8990.00, 'หูฟัง',     100),
  ('iPad Air M2',        'แท็บเล็ต Apple จอ 13 นิ้ว ชิป M2',                            33900.00, 'แท็บเล็ต',   30)
) as v(name, description, price, category_name, stock_quantity)
join public.categories c on c.name = v.category_name
where not exists (select 1 from public.products p where p.name = v.name);

-- 3. product_images (image_name = ไฟล์ใน public/product-image/)
insert into public.product_images (product_id, image_name)
select p.id, v.image_name
from (values
  ('iPhone 16 Pro',      'iphone16pro-front.jpg'),
  ('iPhone 16 Pro',      'iphone16pro-back.jpg'),
  ('Samsung Galaxy S25', 'galaxy-s25-front.jpg'),
  ('MacBook Air M3',     'macbook-air-m3-silver.jpg'),
  ('AirPods Pro 2',      'airpods-pro2-case.jpg')
) as v(product_name, image_name)
join public.products p on p.name = v.product_name
where not exists (
  select 1 from public.product_images i
  where i.product_id = p.id and i.image_name = v.image_name
);

-- 4. customers
-- แถวถูกสร้างโดย trigger ตอนสร้าง auth user แล้ว (user_id UNIQUE) -> upsert เติม profile
-- admin ก็มีแถว customers จาก trigger เช่นกัน (ไม่เป็นไร แค่ไม่มี order)
insert into public.customers (user_id, name, address, phone) values
('a0000000-0000-4000-8000-000000000002', 'สมชาย ใจดี',
 '123 ถ.สุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110', '081-234-5678')
on conflict (user_id) do update
  set name = excluded.name, address = excluded.address, phone = excluded.phone;

-- 5. orders
-- customer_id หาจาก user_id ของ user ปกติ
-- status ต้องเป็นค่าใน enum order_status: pending, paid, shipped, delivered, cancelled
insert into public.orders (ordered_at, customer_id, status, total_amount)
select v.ordered_at, c.id, v.status::public.order_status, v.total_amount
from (values
  (timestamptz '2026-06-01 09:30:00+07', 'delivered', 100790.00),
  (timestamptz '2026-06-01 14:15:00+07', 'delivered',  53890.00),
  (timestamptz '2026-06-02 10:00:00+07', 'paid',       41890.00),
  (timestamptz '2026-06-02 16:45:00+07', 'shipped',    78800.00),
  (timestamptz '2026-06-03 08:20:00+07', 'paid',       79800.00)
) as v(ordered_at, status, total_amount)
cross join (
  select id from public.customers where user_id = 'a0000000-0000-4000-8000-000000000002'
) c
where not exists (
  select 1 from public.orders o where o.customer_id = c.id and o.ordered_at = v.ordered_at
);

-- 6. order_items (10 rows) -- order หาจาก ordered_at, product หาจากชื่อ
-- price = ราคา snapshot ตอนสั่งซื้อ; total_amount ของแต่ละ order = Σ price × quantity
insert into public.order_items (order_id, product_id, quantity, price)
select o.id, p.id, v.quantity, v.price
from (values
  -- Order #1: iPhone 16 Pro x2 + AirPods Pro 2 x1 = 100,790
  (timestamptz '2026-06-01 09:30:00+07', 'iPhone 16 Pro',      2, 45900.00),
  (timestamptz '2026-06-01 09:30:00+07', 'AirPods Pro 2',      1,  8990.00),
  -- Order #2: MacBook Air M3 x1 + AirPods Pro 2 x1 = 53,890
  (timestamptz '2026-06-01 14:15:00+07', 'MacBook Air M3',     1, 44900.00),
  (timestamptz '2026-06-01 14:15:00+07', 'AirPods Pro 2',      1,  8990.00),
  -- Order #3: Galaxy S25 x1 + AirPods Pro 2 x1 = 41,890
  (timestamptz '2026-06-02 10:00:00+07', 'Samsung Galaxy S25', 1, 32900.00),
  (timestamptz '2026-06-02 10:00:00+07', 'AirPods Pro 2',      1,  8990.00),
  -- Order #4: MacBook Air M3 x1 + iPad Air M2 x1 = 78,800
  (timestamptz '2026-06-02 16:45:00+07', 'MacBook Air M3',     1, 44900.00),
  (timestamptz '2026-06-02 16:45:00+07', 'iPad Air M2',        1, 33900.00),
  -- Order #5: iPhone 16 Pro x1 + iPad Air M2 x1 = 79,800
  (timestamptz '2026-06-03 08:20:00+07', 'iPhone 16 Pro',      1, 45900.00),
  (timestamptz '2026-06-03 08:20:00+07', 'iPad Air M2',        1, 33900.00)
) as v(ordered_at, product_name, quantity, price)
join public.orders o on o.ordered_at = v.ordered_at
join public.customers c on c.id = o.customer_id
                       and c.user_id = 'a0000000-0000-4000-8000-000000000002'
join public.products p on p.name = v.product_name
on conflict (order_id, product_id) do nothing;

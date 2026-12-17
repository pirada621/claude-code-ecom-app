# Database Spec — Ecommerce (Supabase / Postgres)

- ER ต้นฉบับ: `specs/ER-Diagram-ecommerce.png`
- Migrations (apply ลง Supabase project แล้วเมื่อ 2026-12-17):
  1. `supabase/migrations/20261217154448_init_ecommerce_schema.sql` — schema, functions, triggers, RLS
  2. `supabase/migrations/20261217154531_explicit_table_grants.sql` — grants ระดับตารางแบบ explicit (ดูหัวข้อ 7)
- ก่อน apply: Supabase project ว่าง (ไม่มีตารางใน `public`, ไม่มี migration)

## 1. ภาพรวม & ขอบเขต

ระบบ ecommerce ที่มี catalog (หมวดหมู่ / สินค้า / รูปสินค้า), ลูกค้าที่ login ผ่าน Supabase Auth, และ order พร้อมรายการสินค้า

| ส่วน | หลักการ |
|---|---|
| Catalog | ทุกคน (anon) อ่านได้, เฉพาะ admin เขียนได้ |
| Customer | เกิดอัตโนมัติตอน sign up, เจ้าของแก้ได้เฉพาะ `name`/`address`/`phone` |
| Order | สร้างผ่าน RPC `create_order` เท่านั้น (ราคา/ยอดรวม/สต็อกคำนวณฝั่ง DB), admin เป็นคนเปลี่ยนสถานะ |
| Admin | ตาราง `admins` แยก, จัดการด้วย `service_role`/Dashboard เท่านั้น |
| รูปภาพ | เก็บแค่ `image_name`; ไฟล์จริงอยู่ที่ `public/product-image/` (ดู `src/lib/products/image.ts`) |

นอกขอบเขต: cart ใน DB, payment, seed data, Supabase Storage

## 2. ER diagram

```mermaid
erDiagram
  auth_users ||--o| customers : "user_id"
  auth_users ||--o| admins : "user_id"
  categories ||--o{ products : "category_id"
  products ||--o{ product_images : "product_id"
  customers ||--o{ orders : "customer_id"
  orders ||--|{ order_items : "order_id"
  products ||--o{ order_items : "product_id"

  categories { int id PK
    varchar name UK }
  products { int id PK
    varchar name
    text description
    numeric price
    int category_id FK
    int stock_quantity }
  product_images { int id PK
    int product_id FK
    text image_name
    timestamptz created_at }
  customers { int id PK
    uuid user_id FK
    varchar name
    varchar address
    varchar phone }
  orders { int id PK
    timestamptz ordered_at
    int customer_id FK
    order_status status
    numeric total_amount }
  order_items { int id PK
    int order_id FK
    int product_id FK
    int quantity
    numeric price }
  admins { uuid user_id PK }
```

## 3. Enum

`public.order_status`: `pending` (default) → `paid` → `shipped` → `delivered`, หรือ `cancelled`

## 4. Tables

ทุกตารางอยู่ใน `public`; PK เป็น `int generated always as identity` (ยกเว้น `admins`); เงินใช้ `numeric(12,2)`
คอลัมน์ที่ **เพิ่มจาก ER** ทำเครื่องหมาย ➕

### categories
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| id | int | NO | identity, PK |
| name | varchar | NO | UNIQUE ➕ |
| created_at | timestamptz | NO | `now()` ➕ |
| updated_at | timestamptz | NO | `now()`, trigger ➕ |

### products
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| id | int | NO | identity, PK |
| name | varchar | NO | |
| description | text | YES | |
| price | numeric(12,2) | YES | CHECK `>= 0` (nullable ตาม ER; `create_order` ปฏิเสธสินค้าที่ไม่มีราคา) |
| category_id | int | YES | FK → categories.id, ON DELETE SET NULL |
| stock_quantity | int | NO | default 0, CHECK `>= 0` ➕ |
| created_at | timestamptz | NO | `now()` ➕ |
| updated_at | timestamptz | NO | `now()`, trigger ➕ |

### product_images
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| id | int | NO | identity, PK |
| product_id | int | NO | FK → products.id, ON DELETE CASCADE |
| image_name | text | NO | ชื่อไฟล์ใน `public/product-image/` |
| created_at | timestamptz | NO | `now()` (ใช้เรียงหา "รูปหลัก" = รูปแรก) |

### customers
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| id | int | NO | identity, PK |
| user_id | uuid | NO | UNIQUE, FK → auth.users.id, ON DELETE CASCADE |
| name, address, phone | varchar | YES | |
| created_at / updated_at | timestamptz | NO | `now()` ➕ |

### orders
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| id | int | NO | identity, PK |
| ordered_at | timestamptz | NO | `now()` |
| customer_id | int | YES | FK → customers.id, ON DELETE SET NULL |
| status | order_status | NO | default `pending` |
| total_amount | numeric(12,2) | YES | CHECK `>= 0` |
| updated_at | timestamptz | NO | `now()`, trigger ➕ |

### order_items
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| id | int | NO | identity, PK |
| order_id | int | NO | FK → orders.id, ON DELETE CASCADE |
| product_id | int | NO | FK → products.id, ON DELETE RESTRICT |
| quantity | int | NO | CHECK `> 0` |
| price | numeric(12,2) | NO | CHECK `>= 0`; snapshot ราคา ณ วันสั่งซื้อ |
| | | | UNIQUE (order_id, product_id) ➕ |

### admins ➕ (ตารางใหม่)
| Column | Type | Null | Default / Constraint |
|---|---|---|---|
| user_id | uuid | NO | PK, FK → auth.users.id, ON DELETE CASCADE |
| created_at | timestamptz | NO | `now()` |

### Indexes
FK ทุกตัวมี index: `products(category_id)`, `product_images(product_id)`, `orders(customer_id)`, `order_items(product_id)`;
`order_items(order_id)` ครอบด้วย unique `(order_id, product_id)`; `customers(user_id)` ครอบด้วย UNIQUE

## 5. Relationships & delete rules

| Child → Parent | On delete | เหตุผล |
|---|---|---|
| product_images → products | CASCADE | รูปไม่มีความหมายถ้าไม่มีสินค้า |
| order_items → orders | CASCADE | รายการเป็นส่วนหนึ่งของ order |
| order_items → products | **RESTRICT** | ลบสินค้าที่เคยถูกสั่งไม่ได้ (รักษาประวัติ) — ให้ซ่อน/เลิกขายแทน |
| products → categories | SET NULL | ลบหมวดแล้วสินค้ายังอยู่ |
| orders → customers | SET NULL | order เก็บเป็นประวัติแม้ลูกค้าถูกลบ |
| customers / admins → auth.users | CASCADE | ลบ user แล้วข้อมูลโปรไฟล์ตามไป |

## 6. Functions & triggers

ทุก function ตั้ง `search_path = ''`. Helper/trigger functions อยู่ใน schema `private` (ไม่ expose ผ่าน Data API)

| Function | Type | หน้าที่ |
|---|---|---|
| `private.set_updated_at()` | trigger (BEFORE UPDATE) | อัปเดต `updated_at` บน categories, products, customers, orders |
| `private.is_admin()` | SECURITY DEFINER, stable | true ถ้า `auth.uid()` อยู่ใน `admins`; execute ให้ `authenticated` เท่านั้น |
| `private.handle_new_user()` | SECURITY DEFINER, trigger บน `auth.users` AFTER INSERT | สร้างแถว `customers` (name จาก `raw_user_meta_data->>'name'`); migration ทำ backfill user ที่มีอยู่แล้วด้วย |
| `private.guard_order_status()` | trigger (BEFORE UPDATE OF status) | ห้ามเปลี่ยนสถานะออกจาก `cancelled` ➕ |
| `private.restore_stock_on_cancel()` | SECURITY DEFINER, trigger (AFTER UPDATE OF status) | เมื่อเป็น `cancelled` คืน `stock_quantity` ตาม order_items |
| `public.create_order(p_items jsonb) → int` | SECURITY DEFINER RPC, execute: `authenticated` | สร้าง order (ดูด้านล่าง) |

### create_order
Input: `[{"productId": 1, "quantity": 2}, ...]` · Output: `orders.id`

1. ต้อง login และมีแถว `customers`; `p_items` ต้องเป็น array ไม่ว่าง
2. ทุกรายการต้องมี `productId`, `quantity > 0`, ห้ามซ้ำ productId
3. lock สินค้า (`FOR UPDATE` เรียงตาม id) → ตรวจว่ามีสินค้าครบ, มี `price`, สต็อกพอ
4. insert `orders` (`pending`, `total_amount` = Σ price × quantity) และ `order_items` (price = ราคาปัจจุบัน), หักสต็อก
5. ทั้งหมดอยู่ใน transaction เดียว; ผิดเงื่อนไขใดๆ → raise exception, ไม่มีอะไรถูกบันทึก

ฝั่ง client เรียก: `supabase.rpc("create_order", { p_items: [...] })`

## 7. Privileges & RLS matrix

RLS เปิดทุกตาราง; policy ใช้ `(select auth.uid())` / `(select private.is_admin())` เพื่อ performance
สิทธิ์ระดับตาราง (GRANT) เป็นชั้นป้องกันที่สองต่อจาก RLS และ **ต้องตั้งแบบ explicit**: project นี้ไม่ได้ให้ default grants กับ `anon`/`authenticated`
(และเหลือ `TRUNCATE/REFERENCES/TRIGGER` ซึ่ง RLS ไม่คุม) migration ที่ 2 จึง revoke ทั้งหมดแล้ว grant เฉพาะที่ policy ต้องใช้ — ถ้าเพิ่มตารางใหม่ต้องเขียน grant เองเสมอ

| Table | anon | authenticated (เจ้าของ) | admin |
|---|---|---|---|
| categories / products / product_images | SELECT | SELECT | SELECT, INSERT, UPDATE, DELETE |
| customers | — | SELECT แถวตัวเอง, UPDATE `name,address,phone` แถวตัวเอง | SELECT ทั้งหมด |
| orders | — | SELECT ของตัวเอง | SELECT ทั้งหมด, UPDATE `status` เท่านั้น |
| order_items | — | SELECT ของ order ตัวเอง | SELECT ทั้งหมด |
| admins | — | — | — (service_role เท่านั้น) |

- INSERT/DELETE บน customers, orders, order_items จาก client ทำไม่ได้ (ผ่าน trigger / `create_order` / service_role)
- `order_items` SELECT policy ใช้ `exists (select 1 from orders ...)` จึงสืบทอดสิทธิ์จาก RLS ของ `orders`
- เพิ่ม admin: `insert into public.admins (user_id) values ('<auth user uuid>');` ด้วย service_role/SQL editor

## 8. Flows

1. **Sign up** → Supabase Auth สร้าง `auth.users` → trigger สร้าง `customers` (ว่าง) → ผู้ใช้เติม name/address/phone ภายหลัง
2. **Checkout** → client เรียก `create_order` → ได้ `order_id` (status `pending`, สต็อกถูกหักแล้ว)
3. **Admin** เปลี่ยน `status` ตามขั้น pending → paid → shipped → delivered
4. **Cancel** → admin ตั้ง `cancelled` → trigger คืนสต็อก; หลังจากนั้นเปลี่ยนสถานะอีกไม่ได้

## 9. จุดที่เบี่ยงจาก ER

- เพิ่ม `products.stock_quantity`, ตาราง `admins`, `created_at/updated_at` (categories, products, customers, orders) + trigger
- เพิ่ม UNIQUE: `categories.name`, `customers.user_id`, `order_items(order_id, product_id)`
- เพิ่ม CHECK (`price`, `total_amount` ≥ 0, `stock_quantity` ≥ 0, `quantity` > 0) และ index บน FK — ผู้ใช้ไม่ได้เลือกหัวข้อนี้ในการสัมภาษณ์ แต่ใส่ขั้นต่ำเพราะจำเป็นต่อความถูกต้องของสต็อกและ performance ของ RLS
- เพิ่ม `guard_order_status` (ไม่อยู่ในแผนเดิม) เพราะถ้าออกจาก `cancelled` ได้ สต็อกที่คืนแล้วจะไม่ถูกหักซ้ำ
- `price`/`total_amount` ยัง nullable ตาม ER

## 10. Open items / Follow-up

- ค้นหาชื่อสินค้า: โค้ดใช้ `ilike '%q%'` — พิจารณา `pg_trgm` GIN index เมื่อข้อมูลเยอะ
- ลูกค้ายกเลิก order เอง (ตอนนี้เฉพาะ admin) และตารางสถานะที่อนุญาต (state machine เต็ม)
- Cart ใน DB, payment/refund, ที่อยู่หลายรายการ
- ย้ายรูปไป Supabase Storage (ต้องแก้ `resolveProductImageUrl`)
- Seed data (หมวดหมู่/สินค้าตัวอย่าง จาก `src/lib/mock-data.ts`)

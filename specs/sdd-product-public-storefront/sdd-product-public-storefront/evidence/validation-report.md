# Validation Report: Public Storefront (PF-STORE-001)

วันที่ตรวจ: 2026-12-18 · US-06 (เรียงตามราคา): **implemented**

## สถาปัตยกรรม (T-00)

Next.js 16.2.10 App Router · Server Components อ่าน Supabase ผ่าน `@supabase/supabase-js` ด้วย anon/publishable key (ไม่มี ORM) · Vitest + Testing Library

| หน้าที่ | ไฟล์ |
|---|---|
| Routes | `src/app/products/(listing)/{page,loading}.tsx`, `src/app/products/[id]/page.tsx`, `src/app/products/error.tsx` |
| Data access | `src/lib/products/data.ts` |
| URL parser / href | `src/lib/products/query-params.ts` |
| Image resolver / placeholder | `src/lib/products/image.ts`, `public/product-image/nopic.png` |
| Currency | `src/lib/format/currency.ts` |
| UI | `src/components/products/` |

## ข้อที่พบว่าไม่ตรง spec และแก้แล้ว

| # | อาการ | Requirement | การแก้ |
|---|---|---|---|
| 1 | `loading.tsx` ครอบ `[id]` ทำให้ 404 ตอบ HTTP 200 | FR-06, AT-08 | ย้าย listing ไป route group `(listing)` |
| 2 | `page`, `category`, `id` ที่เกินช่วง `int4` ทำให้ query error และยอมรับ `1e3`, `0x10` | §6.2, §10 | parser รับเฉพาะตัวเลขในช่วง `int4` |
| 3 | `%`, `_` ในคำค้นทำงานเป็น wildcard | FR-04 | escape ก่อนส่ง `ILIKE` |
| 4 | ส่งช่องค้นหาว่างได้ `?q=` และช่องค้นหาค้างคำเดิมหลังล้าง filter | §6.3 | สร้าง href ด้วย `buildProductsHref`, remount input ตาม `q` |
| 5 | ปุ่มแบ่งหน้าที่ disabled เป็น `span` ไม่มี role | §9 | `role="link"` + `aria-disabled` |
| 6 | หัวข้อข้ามระดับ `h1` → `h3` | §9 | ใช้ `h2` |
| 7 | สินค้าไม่มีราคาจะขึ้นก่อนเมื่อเรียงมากไปน้อย | FR-07 | `NULLS LAST` |
| 8 | ปุ่ม “ลองใหม่” ไม่ fetch ใหม่ และใช้ `priority` ที่ deprecated | §10 | `unstable_retry`, `loading`/`fetchPriority` |
| 9 | สินค้าที่ `price` เป็น `NULL` แสดง `฿0.00` | FR-02 (เพิ่มกติกาใน spec) | แสดง `ไม่ระบุราคา` |

## ผลตรวจอัตโนมัติ

| คำสั่ง | ผล |
|---|---|
| `npm test` | 6 files, 56 tests ผ่าน |
| `npx tsc --noEmit` | ผ่าน |
| `npx eslint src __tests__` | ผ่าน (`npm run lint` ทั้ง repo ยังมี error จากไฟล์ใต้ `.agents/`) |
| `npm run build` | ผ่าน, `/products` และ `/products/[id]` เป็น dynamic |
| axe-core บน `<main>` 9 URL × desktop 1280 และ mobile 375 | ไม่พบ violation, ไม่มี horizontal scroll |

## Acceptance Tests

“จริง” = production build ต่อ Supabase จริง (สินค้า 5 ชิ้น) · “จำลอง” = PostgREST จำลอง สินค้า 30 ชิ้น

| AT | ผล | Evidence |
|---|---|---|
| 01 listing ≤ 12 | ผ่าน | จำลอง: 12 / 12 / 6 ใบ; `pagination-page1.png` |
| 02 ไม่มีรูป | ผ่าน | จริง: iPad Air M2; `listing-desktop.png`, `detail-no-image-*.png` |
| 03 category | ผ่าน | จริง: `?category=4` ได้ 2 ชิ้นในหมวดนั้น |
| 04 search บางส่วน | ผ่าน | จริง: `?q=iphone` ได้ iPhone 16 Pro |
| 05 search + category | ผ่าน | จริง: `?q=galaxy&category=4`; test ยืนยันว่าอยู่ใน query เดียว |
| 06 pagination state | ผ่าน | จำลอง: ก่อนหน้า = `/products?q=coffee&category=3&sort=price_asc` |
| 07 detail หลายรูป | ผ่าน | test: 3 รูปตามลำดับ; จริง: `/products/11` มี 2 รูป |
| 08 not found | ผ่าน | จริง: `/products/999999`, `abc`, `99999999999` ได้ HTTP 404 |
| 09 public | ผ่าน | เปิดโดยไม่มี session; ไม่มี `proxy.ts`/`middleware.ts` |
| 10 ไม่มี N+1 | ผ่าน | listing = 1 query สินค้า (รวมรูปหลักและ count) + 1 query หมวดหมู่ |
| 11 sort | ผ่าน | จริง: `price_desc` / `price_asc` เรียงถูกต้อง |

Empty states ครบ 5 กรณี (`empty-*.png`, `page-out-of-range-*.png`) · Database error แสดงข้อความกลาง ๆ และ “ลองใหม่” ใช้งานได้ (`database-error.png` ถ่ายจาก dev mode)

Keyboard (จริง): ช่องค้นหา → ปุ่มค้นหา → หมวดหมู่ → sort → product card เรียงตามลำดับ, Enter ค้นหาและเปิดสินค้าได้

## ตัวอย่าง query (page 2)

```text
GET /rest/v1/products?select=id,name,price,product_images(id,image_name,created_at)
  &product_images.order=created_at.asc.nullslast,id.asc&product_images.limit=1
  &order=id.asc&offset=12&limit=12
```

## Security

อ่านเฉพาะ `categories`, `products`, `product_images` · ไม่มี insert/update/delete/rpc · ไม่พบ secret ใน `.next/static` · log ฝั่ง server มี context และ cause ส่วน client บน production ไม่เห็นรายละเอียด

## Known limitations (รอตัดสินใจ)

1. เมื่อมีหน้าเดียว ปุ่มแบ่งหน้าถูกซ่อนทั้งชุด (FR-05 ตีความได้สองแบบ)
2. `*` ในคำค้นแทนตัวอักษรใดก็ได้หนึ่งตัว (PostgREST ไม่มีวิธี escape)
3. รูปหลักของ iPhone 16 Pro เป็นด้านหลัง เพราะ `created_at` เท่ากันและรูปหลังมี `id` น้อยกว่า (ถูกตาม spec, เป็นเรื่องของข้อมูล)
4. นอก scope: header ค้นหาไป `/search` ซึ่งไม่มีหน้า, ลิงก์ header/footer หลายลิงก์เป็น 404, หน้า 404 กลางแสดงหมวดแฟชั่นจาก mock data, หน้าแรกไม่มีลิงก์ไป `/products`

## ยังไม่เสร็จตาม Definition of Done

Specification, Tasks และ implementation commit แล้ว ยังรอ review

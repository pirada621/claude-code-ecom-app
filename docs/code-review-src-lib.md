# ผลรีวิว TypeScript: `src/lib`

- วันที่: 2026-12-19
- ผู้รีวิว: agent `typescript-reviewer` (อ่านอย่างเดียว)
- ขอบเขต: ไฟล์ TypeScript ทั้ง 12 ไฟล์ใน `src/lib`

## สถานะการแก้ไข (2026-12-19)

- แก้แล้ว: ข้อ 1 (`formatPrice`) และ ESLint ignore `.agents/**`
- หลังแก้: `npm test` ผ่าน 78/78, `tsc --noEmit` ผ่าน, `npm run lint` ผ่าน
- ยังไม่ได้แก้: ข้อ 2-11

## ผลตรวจก่อนแก้ไข

- `tsc --noEmit`: ผ่าน
- `npm run lint`: ไม่ผ่าน (51 errors, 1833 warnings) ทั้งหมดอยู่ใน `.agents/skills/design-taste-frontend/assets/` ไม่มีรายการใน `src/lib`
- ไม่พบบั๊กที่ยืนยันได้ว่าทำให้ระบบล้มใน flow ปัจจุบัน

## ต้องแก้

1. `src/lib/format/currency.ts:12-13`: ราคาที่เป็นค่าว่างหรือไม่ใช่ตัวเลขแสดงเป็น ฿0.00 แทน "ไม่ระบุราคา"
2. `src/lib/products/data.ts:126, 153, 175`: cast ข้อมูลจาก Supabase โดยไม่ตรวจ ถ้า schema เปลี่ยน TypeScript จะไม่เตือน ควร generate database types ให้ `createClient` หรือตรวจด้วย zod

## ควรแก้

3. `src/lib/products/query-params.ts:42`: ใช้ type guard แทน `as` สองครั้ง
4. `src/lib/products/query-params.ts:32`: `.slice(0, 100)` อาจตัด emoji ขาดครึ่ง (ข้อสันนิษฐาน ยังไม่ได้ทดสอบ)
5. `src/lib/contact/send-contact-email.ts`: เพิ่ม `import "server-only"` กันการ import เข้าฝั่ง client
6. `src/lib/contact/types.ts:5-10`: ทำ `ContactFormState` เป็น discriminated union และ derive `ContactInput` ด้วย `z.infer`
7. `src/lib/products/types.ts:30`: `createdAt` ควรเป็น `string | null`

## ข้อเสนอแนะ

8. `src/lib/contact/schema.ts:24-25`: รับ input เป็น `unknown` แล้ว parse ด้วย zod
9. `src/lib/products/data.ts:7` และ `types.ts:12`: ค่า `12` ประกาศซ้ำ
10. `src/lib/mock-data.ts:174-195`: ใช้ `satisfies` และ export array เป็น `readonly`
11. `src/lib/contact/schema.ts:9-13`: ตัดอักขระขึ้นบรรทัดใหม่ออกจาก `name` และ `subject`

## นอกขอบเขต

`eslint.config.mjs` ควรเพิ่ม `.agents/**` ใน `globalIgnores`

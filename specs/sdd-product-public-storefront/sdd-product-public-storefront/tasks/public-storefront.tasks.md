# Tasks: Public Storefront

## 1. Task Execution Rules

1. ทำ task ตามลำดับ dependency
2. ปิด task ได้เมื่อ Acceptance Checks ผ่านและมี Evidence
3. ถ้าพบ requirement ไม่ชัด ให้หยุด implementation และแก้ Specification ก่อน
4. ห้ามเปลี่ยน schema หรือเพิ่ม mutation โดยไม่แก้ scope
5. US-06 เป็น optional และต้องไม่ขวาง Definition of Done ของ US-01 ถึง US-05

### Status Convention

- `[ ]` Not started
- `[-]` In progress
- `[x]` Done
- `[!]` Blocked

---

## Phase 0 — Review and Baseline

### T-00 — ตรวจสอบโครงสร้างโปรเจกต์ปัจจุบัน

**Goal:** ระบุตำแหน่ง route, data-access layer, UI components, test setup และ image resolver ที่มีอยู่

**Dependencies:** ไม่มี

**Mapped requirements:** ทั้งหมด

**Work:**

- [x] ตรวจ framework และ App Router structure
- [x] ระบุ ORM หรือ database client ที่ใช้งาน
- [x] ระบุวิธีเชื่อมต่อ Postgres/Supabase
- [x] ตรวจว่ามี helper format currency หรือไม่
- [x] ตรวจว่ามี placeholder image หรือไม่
- [x] ตรวจว่ามี image URL resolver หรือไม่
- [x] ตรวจ test runner และคำสั่ง typecheck/lint/test
- [x] บันทึกไฟล์ที่จะสร้างหรือแก้

**Acceptance Checks:**

- [x] ไม่มีการแก้ implementation ใน task นี้
- [x] ได้ implementation plan ที่อิงโครงสร้างจริงของ repo
- [x] ระบุความเสี่ยงหรือ conflict กับ Specification

**Evidence:**

- รายชื่อไฟล์ที่เกี่ยวข้อง
- คำสั่งตรวจสอบที่รัน
- สรุป architecture ปัจจุบันแบบสั้น

---

## Phase 1 — Shared Contracts and Utilities

### T-01 — สร้าง types และ query parameter parser

**Goal:** สร้าง contract กลางสำหรับ listing, detail และ URL parameters

**Dependencies:** T-00

**Mapped requirements:** FR-03, FR-04, FR-05, FR-07

**Work:**

- [x] สร้าง type `ProductListItem`
- [x] สร้าง type `ProductListResult`
- [x] สร้าง type `ProductDetail`
- [x] สร้าง parser สำหรับ `q`, `category`, `page`, `sort`
- [x] trim `q` และจำกัดความยาว 100 ตัวอักษร
- [x] normalize page ที่ไม่ถูกต้องเป็น 1
- [x] allowlist sort เฉพาะค่าที่ spec กำหนด
- [x] เพิ่ม unit tests สำหรับ parser

**Acceptance Checks:**

- [x] parser ไม่ throw เมื่อ query parameter ผิดรูปแบบ
- [x] raw query string ไม่ไหลเข้า data-access layer โดยไม่ normalize
- [x] default values ตรงตาม Specification

**Evidence:**

- unit test result
- ตัวอย่าง input/output ของ parser

---

### T-02 — สร้าง currency formatter และ image resolver

**Goal:** รวม logic ที่ใช้ซ้ำไว้จุดกลาง

**Dependencies:** T-00

**Mapped requirements:** FR-01, FR-02, FR-06, UI requirements

**Work:**

- [x] สร้างหรือ reuse currency formatter สำหรับ `th-TH` และ `THB`
- [x] บังคับทศนิยม 2 ตำแหน่ง
- [x] สร้างหรือ reuse `resolveProductImageUrl(imageName)`
- [x] กำหนด placeholder กลาง
- [x] เพิ่ม unit tests สำหรับ formatter
- [x] ตรวจว่า component ไม่ประกอบ image URL ซ้ำเอง

**Acceptance Checks:**

- [x] ราคา format ด้วย `Intl.NumberFormat` หรือ equivalent
- [x] image resolver รับ `null` ได้
- [x] ไม่มี secret หรือ storage credential ฝังใน client code

**Evidence:**

- unit test result
- ตัวอย่างราคาที่ format แล้ว
- ตัวอย่าง URL/placeholder ที่ resolver คืนค่า

---

## Phase 2 — Data Access

### T-03 — Implement product listing query

**Goal:** ดึง product listing แบบ paginate พร้อม main image โดยไม่มี N+1

**Dependencies:** T-01, T-02

**Mapped requirements:** FR-01, FR-03, FR-04, FR-05, Data Access, Performance

**Work:**

- [x] สร้าง function สำหรับดึง listing
- [x] select เฉพาะ `id`, `name`, `price` และ main image
- [x] ใช้ main image ordering ตาม Specification
- [x] รองรับ `q` แบบ case-insensitive partial match
- [x] รองรับ category filter
- [x] ใช้ page size 12
- [x] ทำ pagination ที่ database
- [x] สร้าง count query ด้วย filter เดียวกัน
- [x] คืน `totalItems` และ `totalPages`
- [x] หลีกเลี่ยง query ต่อรูปต่อสินค้า
- [x] เพิ่ม integration tests หรือ repository tests

**Acceptance Checks:**

- [x] มี `LIMIT/OFFSET` หรือ equivalent
- [x] ไม่มี `SELECT *`
- [x] ไม่มี N+1
- [x] search และ category ใช้ร่วมกันได้
- [x] count ตรงกับ filter ของ item query

**Evidence:**

- test result
- generated SQL/query log หรือคำอธิบาย query plan
- ตัวอย่างผลลัพธ์ page 1 และ page 2

---

### T-04 — Implement category query

**Goal:** ดึงรายการ category สำหรับ filter

**Dependencies:** T-00

**Mapped requirements:** FR-03

**Work:**

- [x] สร้าง function ดึง `id` และ `name`
- [x] กำหนด deterministic ordering
- [x] ไม่ดึง column ที่ไม่จำเป็น
- [x] เพิ่ม test กรณีไม่มี category

**Acceptance Checks:**

- [x] คืน flat list
- [x] ไม่มี dependency กับ auth
- [x] ไม่มี mutation

**Evidence:**

- test result
- ตัวอย่าง result shape

---

### T-05 — Implement product detail query

**Goal:** ดึงรายละเอียดสินค้า หมวดหมู่ และรูปทั้งหมดตาม ID

**Dependencies:** T-02

**Mapped requirements:** FR-06, Data Access

**Work:**

- [x] validate product ID เป็น positive integer
- [x] ดึง product fields ที่ต้องใช้
- [x] join หรือ include category
- [x] ดึงรูปทั้งหมดตาม gallery ordering
- [x] คืน `null` เมื่อไม่พบสินค้า
- [x] เพิ่ม tests สำหรับ found, no image, multiple images และ not found

**Acceptance Checks:**

- [x] รูปเรียงตาม `created_at ASC NULLS LAST, id ASC`
- [x] ไม่ query ตารางนอก scope
- [x] ไม่ throw เมื่อสินค้าไม่มี category หรือรูป
- [x] invalid ID และ not found แยกจัดการได้

**Evidence:**

- test result
- ตัวอย่าง result ของสินค้าที่มีหลายรูป
- ตัวอย่าง result เมื่อไม่พบสินค้า

---

## Phase 3 — Product Listing UI

### T-06 — สร้างหน้า `/products`

**Goal:** แสดง product listing จาก URL state

**Dependencies:** T-01, T-03, T-04

**Mapped requirements:** FR-01, FR-02, FR-08, AT-01, AT-02, AT-09

**Work:**

- [x] สร้างหรือแก้ route `/products`
- [x] อ่าน query parameters ผ่าน parser
- [x] ดึง categories และ listing
- [x] แสดง product grid
- [x] แสดง image, name และ formatted price
- [x] card เชื่อมไป `/products/[id]`
- [x] แสดง placeholder เมื่อไม่มีรูป
- [x] route ต้อง public
- [x] เพิ่ม loading/error boundary ตามรูปแบบของโปรเจกต์

**Acceptance Checks:**

- [x] ไม่เกิน 12 cards ต่อหน้า
- [x] ไม่ต้องล็อกอิน
- [x] รูปทุกภาพมี alt
- [x] product card ใช้งานด้วย keyboard ได้
- [x] ไม่ expose database error

**Evidence:**

- screenshot desktop และ mobile
- URL ที่ทดสอบ
- test/typecheck result

---

### T-07 — สร้าง search และ category filter controls

**Goal:** ให้ผู้ใช้เปลี่ยน filter โดย state สะท้อนใน URL

**Dependencies:** T-06

**Mapped requirements:** FR-03, FR-04, AT-03, AT-04, AT-05

**Work:**

- [x] สร้าง search form
- [x] submit ด้วยปุ่มหรือ Enter
- [x] สร้าง category filter พร้อม “ทั้งหมด”
- [x] selected category ตรงกับ URL
- [x] เปลี่ยน search/category แล้ว reset page
- [x] รักษา filter อีกตัวเมื่อเปลี่ยนค่า
- [x] ล้าง filter โดยลบ parameter จาก URL
- [x] เพิ่ม accessible labels

**Acceptance Checks:**

- [x] `/products?q=brew` ค้นหาแบบ partial match
- [x] `/products?category=3` filter ได้
- [x] `q` และ `category` ทำงานพร้อมกัน
- [x] refresh หน้าแล้ว state ไม่หาย
- [x] link ที่ copy ไปเปิดใหม่ให้ผลลัพธ์เดิม

**Evidence:**

- URLs ของแต่ละ scenario
- screenshot selected state
- test result

---

### T-08 — สร้าง pagination controls

**Goal:** เปลี่ยนหน้าโดยรักษา filter state

**Dependencies:** T-06, T-07

**Mapped requirements:** FR-05, AT-06

**Work:**

- [x] แสดง Previous และ Next
- [x] disable Previous ที่ page 1
- [x] disable Next ที่ last page
- [x] รักษา `q`, `category`, `sort`
- [x] ใช้ page จาก URL
- [x] รองรับ page เกิน total pages
- [x] เพิ่ม accessible state ให้ disabled controls

**Acceptance Checks:**

- [x] page 2 แสดง offset ถูกต้อง
- [x] pagination ไม่ใช้ client-side slicing
- [x] filter state ไม่หายเมื่อเปลี่ยนหน้า
- [x] page invalid normalize เป็น 1
- [x] page เกินช่วงแสดง empty state ตาม spec

**Evidence:**

- URLs page 1/page 2
- query log ที่เห็น limit/offset
- screenshot pagination states

---

### T-09 — Implement listing empty states

**Goal:** แสดงข้อความและ action ที่ตรงกับสาเหตุ

**Dependencies:** T-07, T-08

**Mapped requirements:** FR-08

**Work:**

- [x] empty state เมื่อไม่มีสินค้าในระบบ
- [x] empty state เมื่อ search ไม่พบ
- [x] empty state เมื่อ category ไม่มีสินค้า
- [x] empty state เมื่อ combined filters ไม่พบ
- [x] empty state เมื่อ page เกินช่วง
- [x] เพิ่ม action ล้าง filter หรือกลับหน้าแรก

**Acceptance Checks:**

- [x] ข้อความตรงตาม Specification
- [x] ผู้ใช้กลับสู่ state ที่มีผลลัพธ์ได้
- [x] empty state ไม่แสดงพร้อม product grid

**Evidence:**

- screenshot ทุกกรณี
- URLs ที่ใช้สร้างแต่ละกรณี

---

## Phase 4 — Product Detail UI

### T-10 — สร้างหน้า `/products/[id]`

**Goal:** แสดงรายละเอียดสินค้าและ gallery

**Dependencies:** T-02, T-05

**Mapped requirements:** FR-06, AT-07, AT-08, AT-09

**Work:**

- [x] สร้าง dynamic route
- [x] parse และ validate `id`
- [x] เรียก product detail query
- [x] แสดง name, description, price และ category
- [x] แสดงรูปทั้งหมดตามลำดับ
- [x] แสดง placeholder เมื่อไม่มีรูป
- [x] เรียก 404 mechanism ของ framework เมื่อ invalid/not found
- [x] route ต้อง public
- [x] รองรับ mobile และ desktop

**Acceptance Checks:**

- [x] สินค้ามีหลายรูปแสดงครบ
- [x] รูปทุกภาพมี alt
- [x] product not found แสดง 404
- [x] ไม่มี redirect ไป login
- [x] ไม่แสดง raw image_name เมื่อ URL resolve ไม่สำเร็จ

**Evidence:**

- screenshot found/no-image/not-found
- URLs ที่ทดสอบ
- test/typecheck result

---

## Phase 5 — Optional Scope

### T-11 — เพิ่ม sort ตามราคา

**Goal:** Implement US-06 โดยไม่ทำให้ filter/pagination เดิมเสีย

**Dependencies:** T-03, T-07, T-08

**Mapped requirements:** FR-07, AT-11

**Work:**

- [x] เพิ่ม allowlist `price_asc`, `price_desc`
- [x] เพิ่ม sort ใน database query
- [x] ใช้ secondary order `products.id ASC`
- [x] เพิ่ม sort control
- [x] รักษา q/category ขณะเปลี่ยน sort
- [x] reset page เมื่อเปลี่ยน sort
- [x] รักษา sort ขณะเปลี่ยน page
- [x] เพิ่ม tests

**Acceptance Checks:**

- [x] ascending และ descending ถูกต้อง
- [x] URL สะท้อน sort
- [x] combined state ทำงานครบ
- [x] invalid sort ใช้ default โดยไม่ crash

**Evidence:**

- URLs asc/desc
- test result
- screenshot sort control

---

## Phase 6 — Quality and Validation

### T-12 — Automated tests

**Goal:** ครอบคลุม business behavior และ edge cases หลัก

**Dependencies:** T-06 ถึง T-10; T-11 ถ้า implement

**Mapped requirements:** Acceptance Test Scenarios ทั้งหมด

**Work:**

- [x] unit tests query parser
- [x] unit tests currency formatter
- [x] data-access tests listing
- [x] data-access tests detail
- [x] page/component tests ตาม test stack ของโปรเจกต์
- [x] test combined filters
- [x] test pagination state preservation
- [x] test 404
- [x] test placeholder
- [x] test optional sort หาก implement

**Acceptance Checks:**

- [x] tests ผ่านทั้งหมด
- [x] tests ตรวจ behavior ไม่ผูกกับ implementation detail เกินจำเป็น
- [x] ไม่มี flaky test ที่ทราบอยู่

**Evidence:**

- command ที่ใช้รัน
- full test summary

---

### T-13 — Accessibility and responsive validation

**Goal:** ตรวจ UI ตาม accessibility requirements

**Dependencies:** T-09, T-10

**Mapped requirements:** UI and Accessibility Requirements

**Work:**

- [x] ตรวจ keyboard navigation
- [x] ตรวจ labels และ accessible names
- [x] ตรวจ alt text
- [x] ตรวจ disabled pagination semantics
- [x] ตรวจ mobile viewport
- [x] ตรวจ desktop viewport
- [x] รัน accessibility checker ที่โปรเจกต์รองรับ

**Acceptance Checks:**

- [x] ไม่มี critical accessibility issue
- [x] workflow หลักทำได้ด้วย keyboard
- [x] selected filter ไม่สื่อด้วยสีอย่างเดียว

**Evidence:**

- accessibility report
- screenshots mobile/desktop
- manual keyboard checklist

---

### T-14 — Performance and security review

**Goal:** ยืนยันว่า implementation ตรง constraints

**Dependencies:** T-12

**Mapped requirements:** Performance, Security, Data Access

**Work:**

- [x] ตรวจ query count ของ listing
- [x] ยืนยันไม่มี N+1
- [x] ยืนยัน list query paginate ที่ database
- [x] ตรวจ parameterization
- [x] ตรวจ public route behavior
- [x] ตรวจว่าไม่มี mutation
- [x] ตรวจว่าไม่แตะตารางนอก scope
- [x] ตรวจว่า error response ไม่ expose internals

**Acceptance Checks:**

- [x] query count ไม่โตตามจำนวนสินค้า
- [x] ไม่มี raw SQL interpolation จาก user input
- [x] unauthenticated visitor เข้าได้
- [x] ไม่มี secret ใน client bundle

**Evidence:**

- query log หรือ profiler output
- security review notes
- route access result

---

### T-15 — Final acceptance validation

**Goal:** ตรวจครบทุก Acceptance Criteria และ Definition of Done

**Dependencies:** T-12, T-13, T-14

**Mapped requirements:** US-01 ถึง US-05; US-06 ถ้า implement

**Work:**

- [x] รัน AT-01 ถึง AT-10
- [x] รัน AT-11 ถ้า implement optional sort
- [x] ทำ traceability review ระหว่าง US → FR → AT → Tasks
- [x] ตรวจว่า Specification ไม่มี `TBD`
- [x] ตรวจ diff ว่าไม่มีงานนอก scope
- [x] บันทึก known limitations
- [x] สรุป evidence สำหรับ review

**Acceptance Checks:**

- [!] Definition of Done ผ่านครบ (เหลือ review)
- [x] ทุก required story มี evidence
- [x] optional story ระบุ `implemented` หรือ `deferred`
- [x] reviewer สามารถ reproduce ผลลัพธ์ได้

**Evidence:**

- Acceptance checklist ที่กรอกแล้ว
- test summary
- URLs/screenshots
- final review note

---

## Task Dependency Summary

```text
T-00
├── T-01 ──┬── T-03 ──┬── T-06 ── T-07 ── T-08 ── T-09
│          │           │                    └── T-11 (optional)
│          │           └── T-11 (optional)
│          └── T-05 ─────────────── T-10
├── T-02 ──┬── T-03
│          ├── T-05
│          ├── T-06
│          └── T-10
└── T-04 ───────────────── T-06

T-09 + T-10 (+ T-11 optional)
          ↓
        T-12
          ↓
        T-13
          ↓
        T-14
          ↓
        T-15
```

## Recommended Classroom Checkpoints

| Checkpoint | After Task | Human Review Focus |
|---|---|---|
| CP-01 | T-00 | AI เข้าใจ repo จริงหรือเดา |
| CP-02 | T-02 | contracts และ shared rules ตรง spec |
| CP-03 | T-05 | query correctness, N+1, scope |
| CP-04 | T-09 | listing behavior และ URL state |
| CP-05 | T-10 | detail, gallery และ 404 |
| CP-06 | T-12 | test coverage และ evidence |
| CP-07 | T-15 | Acceptance Criteria และ DoD |

## Validation

ผลตรวจ, evidence และข้อจำกัดอยู่ที่ [`../evidence/validation-report.md`](../evidence/validation-report.md)

// @vitest-environment node
import { describe, expect, test } from "vitest";

import { getCategories, getProductDetail, getProductListing, ProductQueryError } from "@/lib/products/data";
import type { ListingSearchParams } from "@/lib/products/query-params";

import { createFakeSupabase } from "../helpers/fake-supabase";

const DEFAULTS: ListingSearchParams = { q: "", categoryId: null, page: 1, sort: null };

const row = (id: number, images: string[] = []) => ({
  id,
  name: `สินค้า ${id}`,
  price: "100.00",
  product_images: images.map((image_name, index) => ({ id: index + 1, image_name, created_at: null })),
});

describe("getProductListing", () => {
  test("หนึ่ง request ได้ทั้งรายการ รูปหลัก และ count โดย paginate ที่ database", async () => {
    const { client, requests } = createFakeSupabase(() => ({
      body: [row(13, ["front.jpg"]), row(14)],
      count: 14,
    }));

    const result = await getProductListing({ ...DEFAULTS, page: 2 }, client);

    expect(requests).toHaveLength(1); // AT-10: ไม่มี query ต่อรูปต่อสินค้า
    const { params } = requests[0];
    expect(params.get("select")).toBe("id,name,price,sale_price,product_images(id,image_name,created_at)");
    expect(params.get("offset")).toBe("12");
    expect(params.get("limit")).toBe("12");
    expect(params.get("order")).toBe("id.asc");
    expect(params.get("product_images.order")).toBe("created_at.asc.nullslast,id.asc");
    expect(params.get("product_images.limit")).toBe("1");

    expect(result).toMatchObject({ totalItems: 14, totalPages: 2, page: 2, pageSize: 12 });
    expect(result.items.map((item) => item.mainImageName)).toEqual(["front.jpg", null]);
  });

  test("search หาจากชื่อ แท็ก และชื่อหมวด ร่วมกับ filter category", async () => {
    const { client, requests } = createFakeSupabase((request) =>
      request.table === "categories" ? { body: [{ id: 5 }, { id: 6 }] } : { count: 0 }
    );

    await getProductListing({ ...DEFAULTS, q: "coffee", categoryId: 3 }, client);

    expect(requests).toHaveLength(2);
    expect(requests[0].params.get("name")).toBe("ilike.%coffee%");
    expect(requests[1].params.get("or")).toBe(
      '(name.ilike."%coffee%",tags.ilike."%coffee%",category_id.in.(5,6))'
    );
    expect(requests[1].params.get("category_id")).toBe("eq.3");
  });

  test("wildcard ที่ผู้ใช้พิมพ์ถูกค้นเป็นตัวอักษรธรรมดา", async () => {
    const { client, requests } = createFakeSupabase(() => ({ count: 0 }));

    await getProductListing({ ...DEFAULTS, q: "50%_\\*" }, client);

    expect(requests[0].params.get("name")).toBe("ilike.%50\\%\\_\\\\_%");
    // ใน `or` ค่าถูกครอบด้วย quote จึงต้อง escape backslash อีกชั้น
    expect(requests[1].params.get("or")).toContain('name.ilike."%50\\\\%\\\\_\\\\\\\\_%"');
  });

  test.each([
    ["price_asc", "price.asc.nullslast,id.asc"],
    ["price_desc", "price.desc.nullslast,id.asc"],
  ] as const)("sort %s", async (sort, order) => {
    const { client, requests } = createFakeSupabase(() => ({ count: 0 }));

    await getProductListing({ ...DEFAULTS, sort }, client);

    expect(requests[0].params.get("order")).toBe(order);
  });

  test("page เกินช่วง (PGRST103) นับใหม่ด้วย filter เดียวกันแทนการ error", async () => {
    const { client, requests } = createFakeSupabase((request) =>
      request.table === "categories"
        ? { body: [] }
        : request.method === "HEAD"
        ? { count: 5 }
        : { status: 416, body: { code: "PGRST103", message: "Requested range not satisfiable" } }
    );

    const result = await getProductListing({ ...DEFAULTS, q: "a", categoryId: 4, page: 9 }, client);

    expect(result).toMatchObject({ items: [], totalItems: 5, totalPages: 1, page: 9 });
    const [listing, count] = requests.filter((request) => request.table === "products");
    expect(count.params.get("or")).toBe(listing.params.get("or"));
    expect(count.params.get("category_id")).toBe("eq.4");
  });

  test("database error ถูกห่อเป็น ProductQueryError ที่ไม่มีรายละเอียดภายในใน message", async () => {
    const { client } = createFakeSupabase(() => ({
      status: 400,
      body: { code: "42P01", message: "relation secret does not exist" },
    }));

    const error = await getProductListing(DEFAULTS, client).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ProductQueryError);
    expect((error as Error).message).not.toContain("secret");
  });
});

describe("getCategories", () => {
  test("เลือกเฉพาะ id, name เรียงแบบ deterministic และเป็น read-only", async () => {
    const { client, requests } = createFakeSupabase(() => ({ body: [{ id: 4, name: "สมาร์ทโฟน" }] }));

    expect(await getCategories(client)).toEqual([{ id: 4, name: "สมาร์ทโฟน" }]);
    expect(requests[0]).toMatchObject({ method: "GET", table: "categories" });
    expect(requests[0].params.get("select")).toBe("id,name");
    expect(requests[0].params.get("order")).toBe("id.asc");
  });

  test("ไม่มี category คืน list ว่าง", async () => {
    const { client } = createFakeSupabase(() => ({ body: [] }));
    expect(await getCategories(client)).toEqual([]);
  });
});

describe("getProductDetail", () => {
  test("พบสินค้าหลายรูป: เรียงตาม gallery ordering", async () => {
    const { client, requests } = createFakeSupabase(() => ({
      body: [
        {
          ...row(10, ["a.jpg", "b.jpg", "c.jpg"]),
          description: "รายละเอียด",
          categories: { id: 4, name: "สมาร์ทโฟน" },
        },
      ],
    }));

    const product = await getProductDetail(10, client);

    expect(requests).toHaveLength(1);
    expect(requests[0].params.get("id")).toBe("eq.10");
    expect(requests[0].params.get("product_images.order")).toBe("created_at.asc.nullslast,id.asc");
    expect(product?.category).toEqual({ id: 4, name: "สมาร์ทโฟน" });
    expect(product?.images.map((image) => image.imageName)).toEqual(["a.jpg", "b.jpg", "c.jpg"]);
  });

  test("ไม่มีรูปและไม่มี category ไม่ throw", async () => {
    const { client } = createFakeSupabase(() => ({
      body: [{ ...row(9), description: null, categories: null }],
    }));

    expect(await getProductDetail(9, client)).toMatchObject({ category: null, images: [] });
  });

  test("สีสินค้า: คงลำดับไว้ และตัดรายการที่ข้อมูลไม่ถูกต้องออก", async () => {
    const colors = [
      { name: "ดำ", hex: "#222224" },
      { name: "ครีม", hex: "#E6E0D3" },
      { name: "", hex: "#ffffff" },
      { name: "แดง", hex: "red" },
      null,
    ];
    const { client, requests } = createFakeSupabase(() => ({
      body: [{ ...row(9), description: null, categories: null, colors }],
    }));

    const product = await getProductDetail(9, client);

    expect(requests[0].params.get("select")).toContain("colors");
    expect(product?.colors).toEqual(colors.slice(0, 2));
  });

  test("ไม่พบสินค้าคืน null", async () => {
    const { client } = createFakeSupabase(() => ({ body: [] }));
    expect(await getProductDetail(404, client)).toBeNull();
  });
});

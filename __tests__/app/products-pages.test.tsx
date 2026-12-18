import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import ProductDetailPage from "@/app/products/[id]/page";
import ProductsPage from "@/app/products/(listing)/page";

import { createFakeSupabase, type FakeReply, type FakeRequest } from "../helpers/fake-supabase";

let fake: ReturnType<typeof createFakeSupabase>;

vi.mock("@/lib/supabase/client", () => ({ getSupabaseClient: () => fake.client }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() }),
}));

const categories = [{ id: 4, name: "สมาร์ทโฟน" }];
const product = (id: number) => ({ id, name: `สินค้า ${id}`, price: "100.00", product_images: [] });

function mockDatabase(products: (request: FakeRequest) => FakeReply) {
  fake = createFakeSupabase((request) =>
    request.table === "categories" ? { body: categories } : products(request)
  );
}

async function renderListing(searchParams: Record<string, string> = {}) {
  render(await ProductsPage({ searchParams: Promise.resolve(searchParams) }));
}

beforeEach(() => mockDatabase(() => ({ body: [], count: 0 })));

describe("/products", () => {
  test("แสดง card พร้อม placeholder, ชื่อ, ราคา และลิงก์ไปหน้ารายละเอียด", async () => {
    mockDatabase(() => ({ body: [product(9)], count: 1 }));

    await renderListing();

    const link = screen.getByRole("link", { name: /สินค้า 9/ });
    expect(link.getAttribute("href")).toBe("/products/9");
    expect(link.textContent).toContain("฿100.00");
    expect(screen.getByRole("img", { name: "ไม่มีรูปสินค้า" }).getAttribute("src")).toContain("nopic.png");
    expect(fake.requests).toHaveLength(2); // categories + listing
  });

  test("pagination รักษา filter และหน้าแรกมีปุ่ม ก่อนหน้า แบบ disabled", async () => {
    mockDatabase(() => ({ body: [product(1)], count: 30 }));

    await renderListing({ q: "สินค้า", category: "4", sort: "price_asc" });

    expect(screen.getByRole("link", { name: "ก่อนหน้า" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("link", { name: "ถัดไป" }).getAttribute("href")).toBe(
      `/products?q=${encodeURIComponent("สินค้า")}&category=4&page=2&sort=price_asc`
    );
  });

  test("หน้าสุดท้ายมีปุ่ม ถัดไป แบบ disabled", async () => {
    mockDatabase(() => ({ body: [product(25)], count: 30 }));

    await renderListing({ page: "3" });

    expect(screen.getByRole("link", { name: "ถัดไป" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("link", { name: "ก่อนหน้า" }).getAttribute("href")).toBe("/products?page=2");
  });

  test("category ที่เลือกมี aria-current", async () => {
    await renderListing({ category: "4" });

    expect(screen.getByRole("link", { name: "สมาร์ทโฟน" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("link", { name: "ทั้งหมด" }).getAttribute("href")).toBe("/products");
  });

  test.each([
    [{}, 0, "ยังไม่มีสินค้าในระบบ", "/"],
    [{ q: "zz" }, 0, "ไม่พบสินค้าที่ตรงกับคำค้นหา", "/products"],
    [{ category: "4" }, 0, "ไม่พบสินค้าในหมวดหมู่นี้", "/products"],
    [{ q: "zz", category: "4" }, 0, "ไม่พบสินค้าตามเงื่อนไขที่เลือก", "/products"],
    [{ page: "99" }, 5, "ไม่พบสินค้าในหน้านี้", "/products"],
  ])("empty state %j", async (searchParams, count, message, href) => {
    mockDatabase(() => ({ body: [], count }));

    await renderListing(searchParams as Record<string, string>);

    const paragraph = screen.getByText(message);
    expect(paragraph.parentElement?.querySelector("a")?.getAttribute("href")).toBe(href);
    expect(screen.queryByRole("article")).toBeNull();
  });
});

describe("/products/[id]", () => {
  const renderDetail = (id: string) => ProductDetailPage({ params: Promise.resolve({ id }) });
  const notFoundError = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

  test.each(["abc", "0", "1.5", "99999999999"])("id %j เป็น 404 โดยไม่ query", async (id) => {
    await expect(renderDetail(id)).rejects.toMatchObject(notFoundError);
    expect(fake.requests).toHaveLength(0);
  });

  test("ไม่พบสินค้าเป็น 404", async () => {
    await expect(renderDetail("999")).rejects.toMatchObject(notFoundError);
  });

  test("แสดงข้อมูล หมวดหมู่ และรูปครบตามลำดับ", async () => {
    mockDatabase(() => ({
      body: [
        {
          ...product(10),
          description: "รายละเอียดสินค้า",
          categories: categories[0],
          product_images: ["a.jpg", "b.jpg", "c.jpg"].map((image_name, id) => ({ id, image_name })),
        },
      ],
    }));

    render(await renderDetail("10"));

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("สินค้า 10");
    expect(screen.getByText("รายละเอียดสินค้า")).toBeDefined();
    expect(screen.getByText("สมาร์ทโฟน")).toBeDefined();
    expect(screen.getByText("฿100.00")).toBeDefined();
    const sources = screen.getAllByRole("img").map((image) => decodeURIComponent(image.getAttribute("src")!));
    expect(sources).toHaveLength(3);
    ["a.jpg", "b.jpg", "c.jpg"].forEach((name, index) => expect(sources[index]).toContain(name));
  });

  test("สินค้าไม่มีรูปแสดง placeholder", async () => {
    mockDatabase(() => ({ body: [{ ...product(9), description: null, categories: null }] }));

    render(await renderDetail("9"));

    expect(screen.getByRole("img", { name: "ไม่มีรูปสินค้า" }).getAttribute("src")).toContain("nopic.png");
  });
});

import { describe, expect, test } from "vitest";

import {
  buildProductsHref,
  parseListingSearchParams,
  parsePositiveIntParam,
  type ListingSearchParams,
} from "@/lib/products/query-params";

const DEFAULTS: ListingSearchParams = { q: "", categoryId: null, page: 1, sort: null };

describe("parseListingSearchParams", () => {
  test("ค่าเริ่มต้นเมื่อไม่มี query string", () => {
    expect(parseListingSearchParams({})).toEqual(DEFAULTS);
  });

  test("อ่านค่าที่ถูกต้องครบทุกตัว", () => {
    expect(
      parseListingSearchParams({ q: "  coffee  ", category: "3", page: "2", sort: "price_desc" })
    ).toEqual({ q: "coffee", categoryId: 3, page: 2, sort: "price_desc" });
  });

  test("จำกัด q ที่ 100 ตัวอักษร และตัด NUL", () => {
    expect(parseListingSearchParams({ q: "a".repeat(150) }).q).toHaveLength(100);
    expect(parseListingSearchParams({ q: "a\0b" }).q).toBe("ab");
  });

  test.each(["0", "-1", "1.5", "abc", "", "1e3", "0x10", " 2 ", "2147483648", "99999999999"])(
    "page/category = %j ใช้ค่า default",
    (value) => {
      const parsed = parseListingSearchParams({ page: value, category: value });
      expect(parsed.page).toBe(1);
      expect(parsed.categoryId).toBeNull();
    }
  );

  test("sort นอก allowlist ใช้ค่า default และ parameter ซ้ำใช้ค่าแรก", () => {
    expect(parseListingSearchParams({ sort: "name; drop table" }).sort).toBeNull();
    expect(parseListingSearchParams({ q: ["brew", "tea"] }).q).toBe("brew");
  });

  test("product id ต้องเป็น positive integer ในช่วง int4", () => {
    expect(parsePositiveIntParam("10")).toBe(10);
    for (const bad of ["abc", "0", "-3", "1.0", "1e1", "99999999999", undefined]) {
      expect(parsePositiveIntParam(bad)).toBeNull();
    }
  });
});

describe("buildProductsHref", () => {
  const current: ListingSearchParams = { q: "coffee", categoryId: 3, page: 2, sort: "price_asc" };

  test("เปลี่ยนหน้าแล้วรักษา q, category และ sort", () => {
    expect(buildProductsHref(current, { page: 3 })).toBe(
      "/products?q=coffee&category=3&page=3&sort=price_asc"
    );
  });

  test.each([
    [{ q: "tea" }, "/products?q=tea&category=3&sort=price_asc"],
    [{ q: "   " }, "/products?category=3&sort=price_asc"],
    [{ categoryId: null }, "/products?q=coffee&sort=price_asc"],
    [{ sort: null }, "/products?q=coffee&category=3"],
  ])("เปลี่ยน filter/sort %j แล้ว reset page และไม่ใส่ค่า default", (patch, href) => {
    expect(buildProductsHref(current, patch)).toBe(href);
  });

  test("ค่า default ล้วน ๆ ได้ /products", () => {
    expect(buildProductsHref(DEFAULTS)).toBe("/products");
  });
});

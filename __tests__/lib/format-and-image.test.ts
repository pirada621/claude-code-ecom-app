import { expect, test } from "vitest";

import { formatPrice } from "@/lib/format/currency";
import { PRODUCT_IMAGE_PLACEHOLDER, resolveProductImageUrl } from "@/lib/products/image";

test("formatPrice: THB, th-TH, ทศนิยม 2 ตำแหน่ง ทั้งค่า number และ numeric string", () => {
  expect(formatPrice(45900)).toBe("฿45,900.00");
  expect(formatPrice("8990.5")).toBe("฿8,990.50");
});

test("resolveProductImageUrl: คืน URL ใต้ /product-image และ placeholder เมื่อไม่มีรูป", () => {
  expect(resolveProductImageUrl("iphone16pro-front.jpg")).toBe("/product-image/iphone16pro-front.jpg");
  expect(resolveProductImageUrl("a b?.jpg")).toBe("/product-image/a%20b%3F.jpg");
  for (const empty of [null, undefined, ""]) {
    expect(resolveProductImageUrl(empty)).toBe(PRODUCT_IMAGE_PLACEHOLDER);
  }
});

test("formatPrice: ไม่มีราคาแสดง 'ไม่ระบุราคา' ส่วนราคา 0 ยังแสดงเป็นตัวเลข", () => {
  expect(formatPrice(null)).toBe("ไม่ระบุราคา");
  expect(formatPrice(0)).toBe("฿0.00");
});

test("formatPrice: ค่าว่างหรือค่าที่ไม่ใช่ตัวเลขแสดง 'ไม่ระบุราคา'", () => {
  for (const invalid of ["", "   ", "abc", "NaN", Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(formatPrice(invalid)).toBe("ไม่ระบุราคา");
  }
});

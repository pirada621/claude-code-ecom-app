import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { ProductListingEmptyState } from "@/components/products/empty-state";

test("ค้นหาไม่พบสินค้า: แสดงข้อความ และลิงก์ล้างคำค้นหาที่ยังคงการเรียงลำดับไว้", () => {
  render(
    <ProductListingEmptyState
      reason="no-search-results"
      current={{ q: "xyz", categoryId: null, page: 2, sort: "price_asc" }}
    />
  );

  expect(screen.getByText("ไม่พบสินค้าที่ตรงกับคำค้นหา")).toBeDefined();
  expect(screen.getByRole("link", { name: "ล้างคำค้นหา" }).getAttribute("href")).toBe(
    "/products?sort=price_asc"
  );
});

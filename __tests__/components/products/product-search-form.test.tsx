import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { ProductSearchForm } from "@/components/products/product-search-form";
import type { ListingSearchParams } from "@/lib/products/query-params";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

const current: ListingSearchParams = { q: "brew", categoryId: 3, page: 2, sort: "price_asc" };

function submit(value: string) {
  fireEvent.change(screen.getByRole("searchbox", { name: "ค้นหาสินค้าจากชื่อ" }), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "ค้นหา" }));
}

test("ค้นหาใหม่: trim คำค้น reset page และรักษา category กับ sort", () => {
  render(<ProductSearchForm current={current} />);
  submit("  coffee  ");
  expect(push).toHaveBeenLastCalledWith("/products?q=coffee&category=3&sort=price_asc");
});

test("ล้างคำค้นแล้ว submit: ลบ q ออกจาก URL", () => {
  render(<ProductSearchForm current={current} />);
  submit("");
  expect(push).toHaveBeenLastCalledWith("/products?category=3&sort=price_asc");
});

test("เมื่อ q ใน URL เปลี่ยน ช่องค้นหาเปลี่ยนตาม", () => {
  const { rerender } = render(<ProductSearchForm current={current} />);
  rerender(<ProductSearchForm current={{ ...current, q: "" }} />);
  expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
});

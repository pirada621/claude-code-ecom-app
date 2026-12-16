import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { buildProductsHref, type ListingSearchParams } from "@/lib/products/query-params";

export type ListingEmptyReason =
  | "no-products"
  | "no-search-results"
  | "no-category-results"
  | "no-combined-results"
  | "page-out-of-range";

/** Which empty-state reason applies, per FR-08's decision table. */
export function resolveListingEmptyReason(
  current: ListingSearchParams,
  totalItems: number,
  totalPages: number
): ListingEmptyReason | null {
  if (totalItems > 0) {
    return current.page > totalPages ? "page-out-of-range" : null;
  }

  if (current.q && current.categoryId) return "no-combined-results";
  if (current.q) return "no-search-results";
  if (current.categoryId) return "no-category-results";
  return "no-products";
}

export function ProductListingEmptyState({
  reason,
  current,
}: {
  reason: ListingEmptyReason;
  current: ListingSearchParams;
}) {
  const { message, actionLabel, actionHref } = (() => {
    switch (reason) {
      case "no-products":
        return {
          message: "ยังไม่มีสินค้าในระบบ",
          actionLabel: "กลับไปหน้าแรก",
          actionHref: "/",
        };
      case "no-search-results":
        return {
          message: "ไม่พบสินค้าที่ตรงกับคำค้นหา",
          actionLabel: "ล้างคำค้นหา",
          actionHref: buildProductsHref(current, { q: null }),
        };
      case "no-category-results":
        return {
          message: "ไม่พบสินค้าในหมวดหมู่นี้",
          actionLabel: "ดูสินค้าทั้งหมด",
          actionHref: buildProductsHref(current, { categoryId: null }),
        };
      case "no-combined-results":
        return {
          message: "ไม่พบสินค้าตามเงื่อนไขที่เลือก",
          actionLabel: "ล้างตัวกรองทั้งหมด",
          actionHref: "/products",
        };
      case "page-out-of-range":
        return {
          message: "ไม่พบสินค้าในหน้านี้",
          actionLabel: "กลับไปหน้าแรก",
          actionHref: buildProductsHref(current, { page: 1 }),
        };
    }
  })();

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border py-20 text-center">
      <p className="text-body text-muted-foreground">{message}</p>
      <Link href={actionHref} className={buttonVariants({ variant: "outline", size: "sm" })}>
        {actionLabel}
      </Link>
    </div>
  );
}

import type { Metadata } from "next";

import { CategoryFilter } from "@/components/products/category-filter";
import { ProductListingEmptyState, resolveListingEmptyReason } from "@/components/products/empty-state";
import { ProductCard } from "@/components/products/product-card";
import { ProductPagination } from "@/components/products/pagination";
import { ProductSearchForm } from "@/components/products/product-search-form";
import { SortControl } from "@/components/products/sort-control";
import { getCategories, getProductListing } from "@/lib/products/data";
import { parseListingSearchParams } from "@/lib/products/query-params";

export const metadata: Metadata = {
  title: "สินค้าทั้งหมด",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const current = parseListingSearchParams(await searchParams);

  const [categories, listing] = await Promise.all([getCategories(), getProductListing(current)]);

  const emptyReason = resolveListingEmptyReason(current, listing.totalItems, listing.totalPages);

  return (
    <section className="container-page py-10 lg:py-14">
      <h1 className="text-headline text-foreground">สินค้าทั้งหมด</h1>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ProductSearchForm current={current} />
        <CategoryFilter categories={categories} current={current} />
      </div>

      <div className="mt-4">
        <SortControl current={current} />
      </div>

      {emptyReason ? (
        <div className="mt-12">
          <ProductListingEmptyState reason={emptyReason} current={current} />
        </div>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {listing.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-12">
            <ProductPagination current={current} totalPages={listing.totalPages} />
          </div>
        </>
      )}
    </section>
  );
}

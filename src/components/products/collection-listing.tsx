import Link from "next/link";

import { ProductCard } from "@/components/products/product-card";
import { ProductPagination } from "@/components/products/pagination";
import { buttonVariants } from "@/components/ui/button";
import type { ListingSearchParams } from "@/lib/products/query-params";
import type { ProductListResult } from "@/lib/products/types";

/**
 * Shared body of the /collections/* pages: heading, count, grid, pagination and
 * an empty state. Search, category and sort controls are not offered here.
 */
export function CollectionListing({
  eyebrow,
  title,
  basePath,
  page,
  listing,
  emptyMessage,
}: {
  eyebrow: string;
  title: string;
  /** Path of the collection, e.g. `/collections/sale`; `?page=N` is appended. */
  basePath: string;
  page: number;
  listing: ProductListResult;
  emptyMessage: string;
}) {
  const current: ListingSearchParams = { q: "", categoryId: null, sort: null, page };
  const hasNoProducts = listing.totalItems === 0;
  const pageOutOfRange = !hasNoProducts && listing.items.length === 0;

  const hrefForPage = (target: number) => (target > 1 ? `${basePath}?page=${target}` : basePath);

  return (
    <section className="container-page py-10 lg:py-14">
      <p className="text-overline text-muted-foreground">{eyebrow}</p>
      <h1 className="text-headline mt-2 text-foreground">{title}</h1>

      {hasNoProducts || pageOutOfRange ? (
        <div className="mt-12 flex flex-col items-center gap-4 rounded-xl border border-dashed border-border py-20 text-center">
          <p className="text-body text-muted-foreground">
            {hasNoProducts ? emptyMessage : "ไม่พบสินค้าในหน้านี้"}
          </p>
          <Link
            href={hasNoProducts ? "/products" : basePath}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {hasNoProducts ? "ดูสินค้าทั้งหมด" : "กลับไปหน้าแรกของหมวดนี้"}
          </Link>
        </div>
      ) : (
        <>
          <p data-numeric className="mt-3 text-sm text-muted-foreground">
            {listing.totalItems} รายการ
          </p>

          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {listing.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-12">
            <ProductPagination current={current} totalPages={listing.totalPages} buildHref={hrefForPage} />
          </div>
        </>
      )}
    </section>
  );
}

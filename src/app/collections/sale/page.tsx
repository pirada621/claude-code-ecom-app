import type { Metadata } from "next";

import { CollectionListing } from "@/components/products/collection-listing";
import { getProductListing } from "@/lib/products/data";
import { parseListingSearchParams } from "@/lib/products/query-params";

export const metadata: Metadata = {
  title: "สินค้าลดราคา",
};

export default async function SalePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // Only `page` is meaningful here; search/category/sort are not offered on this listing.
  const { page } = parseListingSearchParams(await searchParams);
  const listing = await getProductListing(
    { q: "", categoryId: null, sort: null, page },
    undefined,
    { onSaleOnly: true }
  );

  return (
    <CollectionListing
      eyebrow="Sale"
      title="สินค้าลดราคา"
      basePath="/collections/sale"
      page={page}
      listing={listing}
      emptyMessage="ตอนนี้ยังไม่มีสินค้าลดราคา"
    />
  );
}

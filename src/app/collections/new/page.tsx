import type { Metadata } from "next";

import { CollectionListing } from "@/components/products/collection-listing";
import { getProductListing } from "@/lib/products/data";
import { parseListingSearchParams } from "@/lib/products/query-params";

export const metadata: Metadata = {
  title: "สินค้ามาใหม่",
};

export default async function NewArrivalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { page } = parseListingSearchParams(await searchParams);
  const listing = await getProductListing(
    { q: "", categoryId: null, sort: null, page },
    undefined,
    { newestFirst: true }
  );

  return (
    <CollectionListing
      eyebrow="New Arrivals"
      title="สินค้ามาใหม่"
      basePath="/collections/new"
      page={page}
      listing={listing}
      emptyMessage="ยังไม่มีสินค้าในระบบ"
    />
  );
}

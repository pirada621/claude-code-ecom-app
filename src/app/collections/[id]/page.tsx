import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { CollectionListing } from "@/components/products/collection-listing";
import { getCategory, getProductListing } from "@/lib/products/data";
import { parseListingSearchParams, parsePositiveIntParam } from "@/lib/products/query-params";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const id = parsePositiveIntParam((await params).id);
  if (id === null) return {};

  const category = await getCategory(id);
  return { title: category?.name ?? "ไม่พบหมวดหมู่" };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const id = parsePositiveIntParam((await params).id);
  if (id === null) notFound();

  const category = await getCategory(id);
  if (!category) notFound();

  const { page } = parseListingSearchParams(await searchParams);
  const listing = await getProductListing({ q: "", categoryId: id, sort: null, page });

  return (
    <CollectionListing
      eyebrow="หมวดหมู่"
      title={category.name}
      basePath={`/collections/${id}`}
      page={page}
      listing={listing}
      emptyMessage="ยังไม่มีสินค้าในหมวดหมู่นี้"
    />
  );
}

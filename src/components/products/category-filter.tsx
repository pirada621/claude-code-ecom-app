import Link from "next/link";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";

import { filterChipVariants } from "@/components/ui/chip";
import { cn } from "@/lib/utils";
import { buildProductsHref, type ListingSearchParams } from "@/lib/products/query-params";
import type { ProductCategory } from "@/lib/products/types";

export function CategoryFilter({
  categories,
  current,
}: {
  categories: ProductCategory[];
  current: ListingSearchParams;
}) {
  if (categories.length === 0) return null;

  const options = [{ id: null as number | null, name: "ทั้งหมด" }, ...categories];

  return (
    <nav aria-label="กรองตามหมวดหมู่" className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = current.categoryId === option.id;
        return (
          <Link
            key={option.id ?? "all"}
            href={buildProductsHref(current, { categoryId: option.id })}
            aria-current={selected ? "true" : undefined}
            className={cn(filterChipVariants({ selected }), "gap-1")}
          >
            {selected && <CheckIcon weight="bold" className="size-3.5" />}
            {option.name}
          </Link>
        );
      })}
    </nav>
  );
}

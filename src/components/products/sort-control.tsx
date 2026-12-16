import Link from "next/link";
import { CheckIcon } from "@phosphor-icons/react/dist/ssr";

import { filterChipVariants } from "@/components/ui/chip";
import { cn } from "@/lib/utils";
import { buildProductsHref, type ListingSearchParams, type SortOption } from "@/lib/products/query-params";

const SORT_LABELS: Array<{ value: SortOption | null; label: string }> = [
  { value: null, label: "ค่าเริ่มต้น" },
  { value: "price_asc", label: "ราคา: น้อยไปมาก" },
  { value: "price_desc", label: "ราคา: มากไปน้อย" },
];

export function SortControl({ current }: { current: ListingSearchParams }) {
  return (
    <nav aria-label="เรียงลำดับสินค้า" className="flex flex-wrap gap-2">
      {SORT_LABELS.map((option) => {
        const selected = current.sort === option.value;
        return (
          <Link
            key={option.label}
            href={buildProductsHref(current, { sort: option.value })}
            aria-current={selected ? "true" : undefined}
            className={cn(filterChipVariants({ selected }), "gap-1")}
          >
            {selected && <CheckIcon weight="bold" className="size-3.5" />}
            {option.label}
          </Link>
        );
      })}
    </nav>
  );
}

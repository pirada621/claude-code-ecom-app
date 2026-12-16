import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ListingSearchParams } from "@/lib/products/query-params";

export function ProductSearchForm({ current }: { current: ListingSearchParams }) {
  return (
    <form action="/products" method="GET" role="search" className="flex w-full max-w-md gap-2">
      <div className="relative flex-1">
        <label htmlFor="product-search" className="sr-only">
          ค้นหาสินค้าจากชื่อ
        </label>
        <MagnifyingGlassIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="product-search"
          name="q"
          type="search"
          defaultValue={current.q}
          placeholder="ค้นหาสินค้าจากชื่อ"
          className="pl-9"
        />
      </div>

      {current.categoryId && <input type="hidden" name="category" value={current.categoryId} />}
      {current.sort && <input type="hidden" name="sort" value={current.sort} />}

      <Button type="submit" variant="outline">
        ค้นหา
      </Button>
    </form>
  );
}

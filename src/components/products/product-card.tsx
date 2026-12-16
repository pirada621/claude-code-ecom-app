import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format/currency";
import { resolveProductImageUrl } from "@/lib/products/image";
import type { ProductListItem } from "@/lib/products/types";

export function ProductCard({ product }: { product: ProductListItem }) {
  return (
    <article className="group flex h-full flex-col">
      <Link
        href={`/products/${product.id}`}
        className="flex h-full flex-col rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-primary/40"
      >
        <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
          <Image
            src={resolveProductImageUrl(product.mainImageName)}
            alt={product.mainImageName ? product.name : "ไม่มีรูปสินค้า"}
            fill
            sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 46vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>

        <div className="flex flex-1 flex-col pt-4">
          <h3 className="line-clamp-2 font-heading text-[17px] leading-snug font-medium tracking-tight text-foreground">
            {product.name}
          </h3>

          <span
            data-numeric
            className="mt-auto pt-3 font-mono text-[15px] font-medium tracking-tight text-foreground"
          >
            {formatPrice(product.price)}
          </span>
        </div>
      </Link>
    </article>
  );
}

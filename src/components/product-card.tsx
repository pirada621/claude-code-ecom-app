import Image from "next/image";
import { HeartIcon, StarIcon } from "@phosphor-icons/react/dist/ssr";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/mock-data";

// Every variant here has to stay legible sitting on top of a photograph,
// so they are all solid fills — no outline or ghost.
const badgeVariant: Record<NonNullable<Product["badge"]>, "default" | "secondary" | "neutral"> = {
  ใหม่: "secondary",
  ลดราคา: "default",
  ขายดี: "neutral",
};

export function ProductCard({ product }: { product: Product }) {
  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null;

  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-muted">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 46vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {product.badge && (
          <Badge
            variant={badgeVariant[product.badge]}
            className="absolute top-3 left-3 backdrop-blur-sm"
          >
            {product.badge}
            {discount ? ` ${discount}%` : null}
          </Badge>
        )}

        {/* Visible by default on touch — only pointer devices get the reveal */}
        <Button
          variant="secondary"
          size="icon-sm"
          className="absolute top-3 right-3 opacity-100 shadow-subtle transition-[opacity,transform] pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 focus-visible:opacity-100"
        >
          <HeartIcon />
          <span className="sr-only">เพิ่ม {product.name} ในรายการโปรด</span>
        </Button>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="text-overline text-muted-foreground">{product.category}</p>
        <h3 className="mt-1.5 line-clamp-2 font-heading text-[17px] leading-snug font-medium tracking-tight text-foreground">
          {product.name}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <StarIcon weight="fill" className="size-3.5 text-tertiary" />
          <span data-numeric>{product.rating}</span>
          <span aria-hidden>·</span>
          <span data-numeric>{product.reviewCount} รีวิว</span>
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-4">
          <span
            data-numeric
            className="font-mono text-[15px] font-medium tracking-tight text-foreground"
          >
            ฿{product.price.toLocaleString()}
          </span>
          {product.compareAtPrice && (
            <span
              data-numeric
              className="font-mono text-xs text-muted-foreground line-through"
            >
              ฿{product.compareAtPrice.toLocaleString()}
            </span>
          )}
        </div>

        <Button variant="outline" size="sm" className="mt-3 w-full">
          หยิบใส่ตะกร้า
        </Button>
      </div>
    </article>
  );
}

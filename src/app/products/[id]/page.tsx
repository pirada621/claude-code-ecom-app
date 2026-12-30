import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import { ColorPicker } from "@/components/products/color-picker";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format/currency";
import { getProductDetail } from "@/lib/products/data";
import { resolveProductImageUrl } from "@/lib/products/image";
import { parsePositiveIntParam } from "@/lib/products/query-params";
import { getDiscountPercent } from "@/lib/products/sale";

type Params = { id: string };

/** At or below this many units the page shows a "low stock" warning. */
const LOW_STOCK_THRESHOLD = 10;

function getStockStatus(quantity: number) {
  if (quantity <= 0) return { variant: "destructive", label: "สินค้าหมด" } as const;
  if (quantity <= LOW_STOCK_THRESHOLD) {
    return { variant: "warning", label: `เหลือเพียง ${quantity} ชิ้น` } as const;
  }
  return { variant: "success", label: "มีสินค้า" } as const;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const id = parsePositiveIntParam((await params).id);
  if (id === null) return {};

  const product = await getProductDetail(id);
  return { title: product?.name ?? "ไม่พบสินค้า" };
}

export default async function ProductDetailPage({ params }: { params: Promise<Params> }) {
  const id = parsePositiveIntParam((await params).id);
  if (id === null) notFound();

  const product = await getProductDetail(id);
  if (!product) notFound();

  const gallery = product.images.length > 0 ? product.images : null;
  const discountPercent = getDiscountPercent(product.price, product.salePrice);
  const stock = getStockStatus(product.stockQuantity);

  return (
    <section className="container-page py-10 lg:py-14">
      <Link href="/products" className="text-sm text-muted-foreground hover:text-foreground">
        &larr; กลับไปหน้าสินค้าทั้งหมด
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="flex flex-col gap-4">
          {gallery ? (
            gallery.map((image) => (
              <div key={image.id} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                <Image
                  src={resolveProductImageUrl(image.imageName)}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1024px) 45vw, 92vw"
                  className="object-cover"
                  loading={image === gallery[0] ? "eager" : "lazy"}
                  fetchPriority={image === gallery[0] ? "high" : "auto"}
                />
              </div>
            ))
          ) : (
            <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
              <Image
                src={resolveProductImageUrl(null)}
                alt="ไม่มีรูปสินค้า"
                fill
                sizes="(min-width: 1024px) 45vw, 92vw"
                className="object-cover"
              />
            </div>
          )}
        </div>

        <div className="flex flex-col">
          {product.category && (
            <p className="text-overline text-muted-foreground">{product.category.name}</p>
          )}
          <h1 className="text-headline mt-2 text-foreground">{product.name}</h1>
          {discountPercent !== null ? (
            <p data-numeric className="mt-4 flex flex-wrap items-baseline gap-x-3 font-mono">
              <span className="text-2xl font-medium text-error">{formatPrice(product.salePrice)}</span>
              <span className="text-base text-muted-foreground">
                <span className="sr-only">ราคาเดิม </span>
                <s>{formatPrice(product.price)}</s>
              </span>
              <Badge variant="destructive">ลด {discountPercent}%</Badge>
            </p>
          ) : (
            <p data-numeric className="mt-4 font-mono text-2xl font-medium text-foreground">
              {formatPrice(product.price)}
            </p>
          )}

          <p className="mt-3">
            <Badge variant={stock.variant}>{stock.label}</Badge>
          </p>

          {product.colors.length > 0 && <ColorPicker key={product.id} colors={product.colors} />}

          {product.description && (
            <p className="mt-6 max-w-[60ch] text-body text-muted-foreground">{product.description}</p>
          )}

          <Link href="/products" className={buttonVariants({ variant: "outline", className: "mt-8 self-start" })}>
            ดูสินค้าอื่น ๆ
          </Link>
        </div>
      </div>
    </section>
  );
}

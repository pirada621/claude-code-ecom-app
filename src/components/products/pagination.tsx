import Link from "next/link";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/dist/ssr";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { buildProductsHref, type ListingSearchParams } from "@/lib/products/query-params";

function PageControl({
  href,
  disabled,
  label,
  icon,
  iconPosition,
}: {
  href: string;
  disabled: boolean;
  label: string;
  icon: React.ReactNode;
  iconPosition: "start" | "end";
}) {
  const content = (
    <>
      {iconPosition === "start" && icon}
      {label}
      {iconPosition === "end" && icon}
    </>
  );

  if (disabled) {
    return (
      // A bare <span> has no role, so assistive tech would ignore aria-disabled.
      <span
        role="link"
        aria-disabled="true"
        className={cn(buttonVariants({ variant: "outline" }), "pointer-events-none opacity-40")}
      >
        {content}
      </span>
    );
  }

  return (
    <Link href={href} className={buttonVariants({ variant: "outline" })}>
      {content}
    </Link>
  );
}

export function ProductPagination({
  current,
  totalPages,
  buildHref = (page) => buildProductsHref(current, { page }),
}: {
  current: ListingSearchParams;
  totalPages: number;
  /** Override for listings that don't live at `/products` (e.g. `/collections/sale`). */
  buildHref?: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const isFirstPage = current.page <= 1;
  const isLastPage = current.page >= totalPages;

  return (
    <nav aria-label="แบ่งหน้าสินค้า" className="flex items-center justify-between gap-4">
      <PageControl
        href={buildHref(current.page - 1)}
        disabled={isFirstPage}
        label="ก่อนหน้า"
        icon={<CaretLeftIcon data-icon="inline-start" />}
        iconPosition="start"
      />

      <p data-numeric className="text-sm text-muted-foreground">
        หน้า {current.page} จาก {totalPages}
      </p>

      <PageControl
        href={buildHref(current.page + 1)}
        disabled={isLastPage}
        label="ถัดไป"
        icon={<CaretRightIcon data-icon="inline-end" />}
        iconPosition="end"
      />
    </nav>
  );
}
